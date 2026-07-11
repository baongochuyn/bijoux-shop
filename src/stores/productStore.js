import { createStore } from '../lib/store.js';
import { api } from '../api/fakeApi.js';
import { getProduct } from '../data/products.js';

/**
 * Thin view over the mock backend. All persistence lives in the API's JSON
 * "database" (localStorage `bijoux_db`); this store just mirrors it and
 * forwards create/update/delete calls, then reflects the returned entity.
 */
export const useProducts = createStore((set, get) => ({
  products: [],
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  error: null,
  saving: false,

  async load() {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    const res = await api.fetchProducts();
    if (res.ok) set({ products: res.data, status: 'ready' });
    else set({ status: 'error', error: res.error });
  },

  getById(id) {
    return get().products.find((p) => p.id === id) || null;
  },

  async create(payload) {
    set({ saving: true });
    const res = await api.createProduct(payload);
    if (res.ok) set({ products: [res.data, ...get().products], saving: false });
    else set({ saving: false });
    return res;
  },

  async update(id, payload) {
    set({ saving: true });
    const res = await api.updateProduct(id, payload);
    if (res.ok) set({ products: get().products.map((p) => (p.id === id ? res.data : p)), saving: false });
    else set({ saving: false });
    return res;
  },

  async remove(id) {
    const res = await api.deleteProduct(id);
    if (res.ok) set({ products: get().products.filter((p) => p.id !== id) });
    return res;
  },

  async setStock(id, stock) {
    const res = await api.setStock(id, stock);
    if (res.ok) set({ products: get().products.map((p) => (p.id === id ? res.data : p)) });
    return res;
  },
}));

export function getBaseProduct(id) {
  return getProduct(id);
}

/** Storefront selector — drafts stay hidden from customers. */
export const selectPublic = (s) => s.products.filter((p) => p.published !== 'draft');
