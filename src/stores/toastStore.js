import { createStore } from '../lib/store.js';

let seq = 0;

export const useToast = createStore((set, get) => ({
  toasts: [],
  push(message) {
    const id = ++seq;
    set({ toasts: [...get().toasts, { id, message }] });
    setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== id) });
    }, 2600);
  },
}));

export const toast = (msg) => useToast.getState().push(msg);
