/**
 * Fake backend. Everything resolves after a short delay to mimic a real API.
 * "Database" of users lives in localStorage; two accounts are seeded on first run.
 *
 * NOTE: passwords are stored in plaintext here ONLY because this is a throwaway
 * front-end mock with no server. Never do this in a real app.
 */
import { PRODUCTS, getProduct } from '../data/products.js';

const USERS_KEY = 'bijoux_users';
const delay = (ms = 550) => new Promise((r) => setTimeout(r, ms));

const SEED_USERS = [
  {
    id: 'u-admin',
    role: 'admin',
    email: 'admin@bijoux.fr',
    password: 'Admin@1234',
    firstName: 'Amélie',
    lastName: 'Dubois',
    phone: '0612345678',
  },
  {
    id: 'u-user',
    role: 'user',
    email: 'client@bijoux.fr',
    password: 'Client@1234',
    firstName: 'Lucas',
    lastName: 'Martin',
    phone: '0698765432',
  },
];

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
  return [...SEED_USERS];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** Strip password before handing a user object to the app. */
function publicUser(u) {
  const { password, ...rest } = u;
  return rest;
}

export const api = {
  async fetchProducts() {
    await delay(400);
    return { ok: true, data: PRODUCTS };
  },

  async fetchProduct(id) {
    await delay(300);
    const p = getProduct(id);
    return p ? { ok: true, data: p } : { ok: false, error: 'Produit introuvable' };
  },

  async login({ email, password }) {
    await delay();
    const users = loadUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase(),
    );
    if (!found || found.password !== password) {
      return { ok: false, error: 'E-mail ou mot de passe incorrect.' };
    }
    return { ok: true, data: publicUser(found) };
  },

  async register(payload) {
    await delay();
    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };
    }
    const newUser = {
      id: `u-${Date.now()}`,
      role: 'user',
      email: payload.email,
      password: payload.password,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
    };
    users.push(newUser);
    saveUsers(users);
    return { ok: true, data: publicUser(newUser) };
  },

  async placeOrder({ items, total, shipping }) {
    await delay(900);
    if (!items || items.length === 0) {
      return { ok: false, error: 'Votre panier est vide.' };
    }
    return {
      ok: true,
      data: {
        orderId: `CMD-${Math.floor(100000 + (total % 900000))}-${items.length}`,
        total,
        shipping,
        placedAt: new Date().toISOString(),
      },
    };
  },
};
