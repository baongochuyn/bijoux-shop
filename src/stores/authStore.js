import { createStore } from '../lib/store.js';
import { api } from '../api/fakeApi.js';

export const useAuth = createStore(
  (set) => ({
    user: null,
    status: 'idle', // 'idle' | 'loading'
    error: null,

    async login(credentials) {
      set({ status: 'loading', error: null });
      const res = await api.login(credentials);
      if (res.ok) {
        set({ user: res.data, status: 'idle', error: null });
      } else {
        set({ status: 'idle', error: res.error });
      }
      return res;
    },

    async register(payload) {
      set({ status: 'loading', error: null });
      const res = await api.register(payload);
      if (res.ok) {
        set({ user: res.data, status: 'idle', error: null });
      } else {
        set({ status: 'idle', error: res.error });
      }
      return res;
    },

    logout() {
      set({ user: null, error: null });
    },

    clearError() {
      set({ error: null });
    },
  }),
  { persist: { key: 'bijoux_auth', pick: (s) => ({ user: s.user }) } },
);

export const isAdmin = (s) => s.user?.role === 'admin';
