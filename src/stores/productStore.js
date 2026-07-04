import { createStore } from '../lib/store.js';
import { api } from '../api/fakeApi.js';
import { PRODUCTS } from '../data/products.js';

const ADMIN_KEY = 'bijoux_admin_products';

function loadAdminProducts() {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAdminProducts(list) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(list));
}

export const useProducts = createStore((set, get) => ({
  products: [],
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  error: null,

  async load() {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    const res = await api.fetchProducts();
    if (res.ok) {
      const admin = loadAdminProducts();
      set({ products: [...admin, ...res.data], status: 'ready' });
    } else {
      set({ status: 'error', error: res.error });
    }
  },

  // admin only — caller gates on role
  addProduct(product) {
    const admin = loadAdminProducts();
    const entry = { ...product, adminAdded: true };
    const nextAdmin = [entry, ...admin];
    saveAdminProducts(nextAdmin);
    set({ products: [entry, ...get().products] });
    return entry;
  },

  removeProduct(id) {
    const admin = loadAdminProducts().filter((p) => p.id !== id);
    saveAdminProducts(admin);
    set({ products: get().products.filter((p) => p.id !== id) });
  },
}));

export function getBaseProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}
