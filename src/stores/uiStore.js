import { createStore } from '../lib/store.js';

/** Controls the auth modal and where to go after a successful sign-in. */
export const useUI = createStore((set) => ({
  authOpen: false,
  authMode: 'login', // 'login' | 'register'
  redirectTo: null, // path to navigate to after auth success

  openAuth(mode = 'login', redirectTo = null) {
    set({ authOpen: true, authMode: mode, redirectTo });
  },
  setAuthMode(mode) {
    set({ authMode: mode });
  },
  closeAuth() {
    set({ authOpen: false, redirectTo: null });
  },
}));
