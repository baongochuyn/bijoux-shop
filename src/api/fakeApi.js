/**
 * Fake backend. Everything resolves after a short delay to mimic a real API.
 *
 * Two JSON "databases" live in localStorage and are seeded on first run:
 *   • bijoux_users   — accounts
 *   • bijoux_db      — the product catalogue (the raw data the endpoints mutate)
 * Product CRUD reads the JSON, manipulates it, writes it back, and returns a
 * JSON response — exactly as a real REST API persisting to a store would.
 *
 * NOTE: passwords are stored in plaintext here ONLY because this is a throwaway
 * front-end mock with no server. Never do this in a real app.
 */
import { PRODUCTS, normalizeProduct } from '../data/products.js';
import { validateProductForm, parseAmount } from '../utils/productValidation.js';
import {
  ORDERS_SEED, CUSTOMERS_SEED, BRANDS_SEED, CATEGORIES_SEED, VARIANTS_SEED,
  PROMOS_SEED, REVIEWS_SEED, ADMIN_USERS_SEED, PAYMENTS_SEED, SETTINGS_SEED,
} from '../data/adminData.js';

const USERS_KEY = 'bijoux_users';
const DB_KEY = 'bijoux_db';
const delay = (ms = 550) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ *
 * The JSON "database" — a document persisted in localStorage. All admin
 * endpoints read it, mutate it and write it back, then return JSON.
 * ------------------------------------------------------------------ */
function defaultDb() {
  return {
    products: PRODUCTS.map((p, i) => normalizeProduct(p, i)),
    orders: ORDERS_SEED,
    customers: CUSTOMERS_SEED,
    brands: BRANDS_SEED,
    categories: CATEGORIES_SEED,
    variants: VARIANTS_SEED,
    promotions: PROMOS_SEED,
    reviews: REVIEWS_SEED,
    adminUsers: ADMIN_USERS_SEED,
    payments: PAYMENTS_SEED,
    settings: SETTINGS_SEED,
  };
}

/** Read the db, backfilling any collection missing from an older saved copy. */
function readDb() {
  let db = null;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) db = JSON.parse(raw);
  } catch {
    /* corrupt — reseed below */
  }
  const seed = defaultDb();
  if (!db || typeof db !== 'object') db = {};
  let changed = false;
  for (const key of Object.keys(seed)) {
    if (db[key] === undefined) { db[key] = seed[key]; changed = true; }
  }
  if (changed) { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* ignore */ } }
  return db;
}

/** Persist the JSON db; returns false if the write failed (e.g. quota). */
function writeDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

const skuInUse = (products, sku, exceptId = null) => {
  const t = String(sku).trim().toUpperCase();
  return products.some((p) => p.id !== exceptId && String(p.sku || '').toUpperCase() === t);
};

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

/** Coerce raw form strings into a canonical, well-typed product entity. */
function toEntity(payload) {
  const num = (v) => {
    const n = parseAmount(v);
    return Number.isFinite(n) ? n : null;
  };
  const images = Array.isArray(payload.images) ? payload.images : [];
  return {
    name: String(payload.name || '').trim(),
    category: payload.category,
    collection: String(payload.collection || '').trim() || null,
    brand: String(payload.brand || '').trim() || null,
    shortDescription: String(payload.shortDescription || '').trim() || null,
    description: String(payload.description || '').trim(),
    price: num(payload.price),
    promoPrice: payload.promoPrice ? num(payload.promoPrice) : null,
    costPrice: payload.costPrice ? num(payload.costPrice) : null,
    vat: payload.vat === '' || payload.vat == null ? null : num(payload.vat),
    images,
    image: images[0] || '',
    stock: Number(payload.stock) || 0,
    minStock: payload.minStock === '' || payload.minStock == null ? 0 : Number(payload.minStock),
    status: payload.status,
    colors: Array.isArray(payload.colors) ? payload.colors : [],
    sizes: Array.isArray(payload.sizes) ? payload.sizes : [],
    material: String(payload.material || '').trim(),
    stone: String(payload.stone || '').trim() || null,
    weight: String(payload.weight || '').trim() || null,
    dimensions: String(payload.dimensions || '').trim() || null,
    published: payload.published === 'published' ? 'published' : 'draft',
    // sensible storefront defaults for freshly-created pieces
    rating: 5,
    reviews: 0,
    adminAdded: true,
  };
}

export const api = {
  async fetchProducts() {
    await delay(400);
    return { ok: true, status: 200, data: readDb().products };
  },

  async fetchProduct(id) {
    await delay(300);
    const p = readDb().products.find((x) => x.id === id);
    return p ? { ok: true, status: 200, data: p } : { ok: false, status: 404, error: 'Produit introuvable' };
  },

  /**
   * POST /products — validate, reject SKU conflicts, insert into the JSON db.
   *
   * @returns {Promise<
   *   | { ok: true,  status: 201, message: string, data: object, persisted: boolean }
   *   | { ok: false, status: 409, error: string, fields: { sku: string } }
   *   | { ok: false, status: 422, error: string, fields: Record<string,string> }
   * >}
   */
  async createProduct(payload) {
    await delay(750);
    const db = readDb();

    const { errors, isValid } = validateProductForm(payload, { products: [] });
    if (!isValid) {
      return { ok: false, status: 422, error: 'Échec de la validation.', fields: errors };
    }

    const sku = String(payload.sku).trim().toUpperCase();
    if (skuInUse(db.products, sku)) {
      return { ok: false, status: 409, error: 'Conflit : ce SKU existe déjà.', fields: { sku: 'Ce SKU est déjà utilisé par un autre produit.' } };
    }

    const now = new Date().toISOString();
    const data = { ...toEntity(payload), sku, id: `prd_${Date.now()}`, createdAt: now, updatedAt: now };
    db.products = [data, ...db.products];
    const persisted = writeDb(db);
    return { ok: true, status: 201, message: 'Produit créé avec succès.', data, persisted };
  },

  /** PUT /products/:id — validate, reject SKU conflicts, patch the JSON db. */
  async updateProduct(id, payload) {
    await delay(650);
    const db = readDb();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return { ok: false, status: 404, error: 'Produit introuvable.' };

    const { errors, isValid } = validateProductForm(payload, { products: [] });
    if (!isValid) {
      return { ok: false, status: 422, error: 'Échec de la validation.', fields: errors };
    }

    const sku = String(payload.sku).trim().toUpperCase();
    if (skuInUse(db.products, sku, id)) {
      return { ok: false, status: 409, error: 'Conflit : ce SKU existe déjà.', fields: { sku: 'Ce SKU est déjà utilisé par un autre produit.' } };
    }

    const data = { ...db.products[idx], ...toEntity(payload), sku, id, updatedAt: new Date().toISOString() };
    db.products[idx] = data;
    const persisted = writeDb(db);
    return { ok: true, status: 200, message: 'Produit mis à jour.', data, persisted };
  },

  /** DELETE /products/:id — remove from the JSON db. */
  async deleteProduct(id) {
    await delay(400);
    const db = readDb();
    if (!db.products.some((p) => p.id === id)) return { ok: false, status: 404, error: 'Produit introuvable.' };
    db.products = db.products.filter((p) => p.id !== id);
    writeDb(db);
    return { ok: true, status: 200, message: 'Produit supprimé.', data: { id } };
  },

  /** Aggregated KPIs for the dashboard, computed from the caller's catalogue. */
  async fetchAdminStats(products = []) {
    await delay(350);
    const revenuePotential = products.reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.stock) || 0), 0);
    const lowStock = products.filter((p) => Number(p.stock) <= (Number(p.minStock) || 0)).length;
    const outOfStock = products.filter((p) => p.status === 'OUT_OF_STOCK' || Number(p.stock) === 0).length;
    return {
      ok: true,
      status: 200,
      data: {
        totalProducts: products.length,
        published: products.filter((p) => p.published === 'published').length,
        drafts: products.filter((p) => p.published === 'draft').length,
        lowStock,
        outOfStock,
        revenuePotential,
        // fictional order figures so the shell feels alive
        ordersToday: readDb().orders.filter((o) => o.date === '2026-07-08').length,
        pendingOrders: readDb().orders.filter((o) => o.status === 'en-attente').length,
        monthRevenue: readDb().orders.filter((o) => o.status === 'livree').reduce((s, o) => s + o.total, 0) + 40200,
      },
    };
  },

  /* ---- generic JSON-db collection endpoints ------------------------ */

  /** GET /:collection — list a whole collection. */
  async list(collection) {
    await delay(280);
    return { ok: true, status: 200, data: readDb()[collection] || [] };
  },

  /** POST /:collection — prepend a record (server assigns the id). */
  async insert(collection, item) {
    await delay(450);
    const db = readDb();
    const rec = { id: `${collection.slice(0, 3)}_${Date.now()}`, ...item };
    db[collection] = [rec, ...(db[collection] || [])];
    writeDb(db);
    return { ok: true, status: 201, message: 'Enregistré.', data: rec };
  },

  /** PATCH /:collection/:id — merge a partial update. */
  async patch(collection, id, changes) {
    await delay(350);
    const db = readDb();
    const arr = db[collection] || [];
    const i = arr.findIndex((x) => x.id === id);
    if (i === -1) return { ok: false, status: 404, error: 'Ressource introuvable.' };
    arr[i] = { ...arr[i], ...changes };
    writeDb(db);
    return { ok: true, status: 200, message: 'Mis à jour.', data: arr[i] };
  },

  /** PUT /:collection — replace a whole collection (batch save of local edits). */
  async saveCollection(collection, items) {
    await delay(500);
    const db = readDb();
    db[collection] = Array.isArray(items) ? items : [];
    writeDb(db);
    return { ok: true, status: 200, message: 'Collection enregistrée.', data: db[collection] };
  },

  /** DELETE /:collection/:id */
  async removeFrom(collection, id) {
    await delay(300);
    const db = readDb();
    db[collection] = (db[collection] || []).filter((x) => x.id !== id);
    writeDb(db);
    return { ok: true, status: 200, message: 'Supprimé.', data: { id } };
  },

  async getSettings() {
    await delay(220);
    return { ok: true, status: 200, data: readDb().settings };
  },

  async saveSettings(changes) {
    await delay(500);
    const db = readDb();
    db.settings = { ...db.settings, ...changes };
    writeDb(db);
    return { ok: true, status: 200, message: 'Paramètres enregistrés.', data: db.settings };
  },

  /** Quick stock adjustment that keeps the status coherent. */
  async setStock(id, stock) {
    await delay(320);
    const db = readDb();
    const i = db.products.findIndex((p) => p.id === id);
    if (i === -1) return { ok: false, status: 404, error: 'Produit introuvable.' };
    const qty = Math.max(0, Number(stock) || 0);
    let status = db.products[i].status;
    if (qty === 0) status = 'OUT_OF_STOCK';
    else if (status === 'OUT_OF_STOCK') status = 'ACTIVE';
    db.products[i] = { ...db.products[i], stock: qty, status };
    writeDb(db);
    return { ok: true, status: 200, data: db.products[i] };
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
