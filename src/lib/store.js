/**
 * minï — a tiny state-management library.
 *
 * ~60 lines, zero deps beyond React's own `useSyncExternalStore`.
 * API is intentionally close to Zustand so it's familiar:
 *
 *   const useCart = createStore((set, get) => ({
 *     items: [],
 *     add: (p) => set((s) => ({ items: [...s.items, p] })),
 *   }));
 *
 *   // in a component — whole state (re-renders on any change):
 *   const cart = useCart();
 *   // or a narrow slice (re-renders only when the slice changes):
 *   const count = useCart((s) => s.items.length);
 *
 * Outside React:
 *   useCart.getState().add(product);
 */
import { useSyncExternalStore } from 'react';

/** Shallow equality — used so selectors returning fresh objects don't over-render. */
export function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    return false;
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) {
    if (!Object.prototype.hasOwnProperty.call(b, k) || !Object.is(a[k], b[k])) {
      return false;
    }
  }
  return true;
}

/**
 * @param {(set, get) => object} createState
 * @param {{ persist?: { key: string, pick?: (state) => object } }} [options]
 */
export function createStore(createState, options = {}) {
  let state;
  const listeners = new Set();

  const getState = () => state;

  const setState = (partial) => {
    const next = typeof partial === 'function' ? partial(state) : partial;
    if (next == null) return;
    const merged = { ...state, ...next };
    // skip notify if nothing actually changed
    if (shallowEqual(state, merged)) return;
    state = merged;
    if (options.persist) writePersisted(options.persist, state);
    listeners.forEach((l) => l());
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  // build initial state, then hydrate from storage if configured
  state = createState(setState, getState);
  if (options.persist) {
    const saved = readPersisted(options.persist);
    if (saved) state = { ...state, ...saved };
  }

  /**
   * Hook. Pass a selector to subscribe to a slice; omit it for whole state.
   * A cached snapshot + shallow compare keeps object-returning selectors stable,
   * which is what stops `useSyncExternalStore` from looping.
   */
  function useStore(selector = (s) => s) {
    let cache;
    let hasCache = false;
    const getSnapshot = () => {
      const nextSlice = selector(state);
      if (hasCache && shallowEqual(cache, nextSlice)) return cache;
      cache = nextSlice;
      hasCache = true;
      return cache;
    };
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  }

  useStore.getState = getState;
  useStore.setState = setState;
  useStore.subscribe = subscribe;
  return useStore;
}

function readPersisted({ key }) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePersisted({ key, pick }, state) {
  try {
    const toSave = pick ? pick(state) : state;
    localStorage.setItem(key, JSON.stringify(toSave));
  } catch {
    /* storage full / disabled — ignore */
  }
}
