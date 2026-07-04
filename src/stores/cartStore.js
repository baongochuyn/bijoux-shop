import { createStore } from '../lib/store.js';

export const useCart = createStore(
  (set, get) => ({
    items: [], // [{ id, name, price, image, category, qty }]

    add(product, qty = 1) {
      const items = get().items;
      const existing = items.find((i) => i.id === product.id);
      if (existing) {
        set({
          items: items.map((i) =>
            i.id === product.id ? { ...i, qty: i.qty + qty } : i,
          ),
        });
      } else {
        set({
          items: [
            ...items,
            {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              category: product.category,
              qty,
            },
          ],
        });
      }
    },

    setQty(id, qty) {
      const q = Math.max(1, Math.min(99, Number(qty) || 1));
      set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: q } : i)) });
    },

    remove(id) {
      set({ items: get().items.filter((i) => i.id !== id) });
    },

    clear() {
      set({ items: [] });
    },
  }),
  { persist: { key: 'bijoux_cart', pick: (s) => ({ items: s.items }) } },
);

// selectors
export const selectCount = (s) => s.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (s) => s.items.reduce((n, i) => n + i.qty * i.price, 0);
