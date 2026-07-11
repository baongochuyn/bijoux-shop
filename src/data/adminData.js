/**
 * Fake seed data for the back-office collections. All fictional. These are the
 * initial rows loaded into the JSON "database" (localStorage `bijoux_db`) the
 * first time the admin console runs; afterwards the endpoints mutate that copy.
 */
import { CATEGORIES, CATEGORY_META } from './products.js';

/** Order lifecycle. Keys are stored on the order; route suffixes map to them. */
export const ORDER_STATUS = {
  'en-attente': { label: 'En attente', tone: 'warn' },
  'en-preparation': { label: 'En préparation', tone: 'info' },
  expediee: { label: 'Expédiée', tone: 'info' },
  livree: { label: 'Livrée', tone: 'success' },
  annulee: { label: 'Annulée', tone: 'danger' },
  retour: { label: 'Retour', tone: 'muted' },
};

/** URL suffix (/admin/commandes/<suffix>) → status key. */
export const ORDER_ROUTE_STATUS = {
  'en-attente': 'en-attente',
  'en-preparation': 'en-preparation',
  expediees: 'expediee',
  livrees: 'livree',
  annulees: 'annulee',
  retours: 'retour',
};

export const ORDERS_SEED = [
  { id: 'ord_1001', ref: 'CMD-24817', customer: 'Camille Laurent', email: 'camille.laurent@email.fr', date: '2026-07-08', status: 'en-attente', total: 4200, payment: 'Carte', items: [{ name: 'Solitaire Éclat', qty: 1, price: 4200 }] },
  { id: 'ord_1002', ref: 'CMD-24815', customer: 'Hugo Moreau', email: 'hugo.moreau@email.fr', date: '2026-07-08', status: 'en-preparation', total: 1780, payment: 'PayPal', items: [{ name: 'Cœur Secret', qty: 1, price: 990 }, { name: 'Puces d’Oreilles Étoile', qty: 1, price: 780 }] },
  { id: 'ord_1003', ref: 'CMD-24810', customer: 'Léa Girard', email: 'lea.girard@email.fr', date: '2026-07-07', status: 'expediee', total: 8900, payment: 'Carte', items: [{ name: 'Rivière de Lumière', qty: 1, price: 8900 }] },
  { id: 'ord_1004', ref: 'CMD-24802', customer: 'Nathan Roux', email: 'nathan.roux@email.fr', date: '2026-07-05', status: 'livree', total: 2650, payment: 'Virement', items: [{ name: 'Jonc Impérial', qty: 1, price: 2650 }] },
  { id: 'ord_1005', ref: 'CMD-24798', customer: 'Chloé Fontaine', email: 'chloe.fontaine@email.fr', date: '2026-07-04', status: 'livree', total: 5400, payment: 'Carte', items: [{ name: 'Bracelet Tennis', qty: 1, price: 5400 }] },
  { id: 'ord_1006', ref: 'CMD-24790', customer: 'Louis Bernard', email: 'louis.bernard@email.fr', date: '2026-07-02', status: 'annulee', total: 1850, payment: 'Carte', items: [{ name: 'Trinité Trois Ors', qty: 1, price: 1850 }] },
  { id: 'ord_1007', ref: 'CMD-24785', customer: 'Manon Petit', email: 'manon.petit@email.fr', date: '2026-06-30', status: 'retour', total: 780, payment: 'PayPal', items: [{ name: 'Puces d’Oreilles Étoile', qty: 1, price: 780 }] },
  { id: 'ord_1008', ref: 'CMD-24779', customer: 'Gabriel Lefevre', email: 'gabriel.lefevre@email.fr', date: '2026-06-29', status: 'expediee', total: 12500, payment: 'Virement', items: [{ name: 'La Classique Or', qty: 1, price: 12500 }] },
];

export const CUSTOMERS_SEED = [
  { id: 'cus_01', firstName: 'Camille', lastName: 'Laurent', email: 'camille.laurent@email.fr', phone: '06 12 44 55 66', ordersCount: 4, totalSpent: 9800, since: '2024-03-11' },
  { id: 'cus_02', firstName: 'Hugo', lastName: 'Moreau', email: 'hugo.moreau@email.fr', phone: '06 98 21 33 47', ordersCount: 2, totalSpent: 2770, since: '2025-01-22' },
  { id: 'cus_03', firstName: 'Léa', lastName: 'Girard', email: 'lea.girard@email.fr', phone: '07 55 66 77 88', ordersCount: 1, totalSpent: 8900, since: '2025-09-02' },
  { id: 'cus_04', firstName: 'Nathan', lastName: 'Roux', email: 'nathan.roux@email.fr', phone: '06 44 55 22 11', ordersCount: 3, totalSpent: 6100, since: '2023-11-30' },
  { id: 'cus_05', firstName: 'Chloé', lastName: 'Fontaine', email: 'chloe.fontaine@email.fr', phone: '07 11 22 33 44', ordersCount: 5, totalSpent: 14300, since: '2022-06-18' },
  { id: 'cus_06', firstName: 'Louis', lastName: 'Bernard', email: 'louis.bernard@email.fr', phone: '06 77 88 99 00', ordersCount: 1, totalSpent: 0, since: '2026-05-04' },
];

export const BRANDS_SEED = [
  { id: 'brd_01', name: 'Maison Lumière', country: 'France' },
  { id: 'brd_02', name: 'Cartier', country: 'France' },
  { id: 'brd_03', name: 'Boucheron', country: 'France' },
  { id: 'brd_04', name: 'Van Cleef & Arpels', country: 'France' },
  { id: 'brd_05', name: 'Chaumet', country: 'France' },
];

/** Configurable variant options per category (editable in the back-office). */
export const VARIANTS_SEED = CATEGORIES.map((name, i) => ({
  id: `var_0${i + 1}`,
  category: name,
  sizeLabel: CATEGORY_META[name].sizeLabel,
  requiresSize: CATEGORY_META[name].requiresSize,
  sizes: [...CATEGORY_META[name].sizes],
}));

export const CATEGORIES_SEED = CATEGORIES.map((name, i) => ({
  id: `cat_0${i + 1}`,
  name,
  slug: name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
}));

export const PROMOS_SEED = [
  { id: 'promo_01', code: 'BIENVENUE10', type: 'percent', value: 10, active: true, expires: '2026-12-31' },
  { id: 'promo_02', code: 'ETE2026', type: 'percent', value: 15, active: true, expires: '2026-08-31' },
  { id: 'promo_03', code: 'LIVRAISON', type: 'fixed', value: 25, active: false, expires: '2026-06-30' },
  { id: 'promo_04', code: 'VIP500', type: 'fixed', value: 500, active: true, expires: '2027-01-31' },
];

export const REVIEWS_SEED = [
  { id: 'rev_01', product: 'Solitaire Éclat', author: 'Camille L.', rating: 5, comment: 'Une pièce absolument sublime, la brillance est incomparable.', date: '2026-07-06', status: 'approved' },
  { id: 'rev_02', product: 'Cœur Secret', author: 'Hugo M.', rating: 4, comment: 'Très joli pendentif, la chaîne est un peu fine à mon goût.', date: '2026-07-05', status: 'approved' },
  { id: 'rev_03', product: 'Bracelet Tennis', author: 'Anonyme', rating: 2, comment: 'Livraison correcte mais fermoir difficile à manipuler.', date: '2026-07-04', status: 'pending' },
  { id: 'rev_04', product: 'Rivière de Lumière', author: 'Léa G.', rating: 5, comment: 'Le bijou de mes rêves, service impeccable.', date: '2026-07-03', status: 'pending' },
  { id: 'rev_05', product: 'Jonc Impérial', author: 'Nathan R.', rating: 5, comment: 'Élégant et bien fini, je recommande.', date: '2026-07-01', status: 'approved' },
  { id: 'rev_06', product: 'Puces d’Oreilles Étoile', author: 'Manon P.', rating: 3, comment: 'Jolies mais plus petites que prévu.', date: '2026-06-28', status: 'pending' },
];

export const ADMIN_USERS_SEED = [
  { id: 'usr_01', name: 'Amélie Dubois', email: 'admin@bijoux.fr', role: 'Administrateur', lastLogin: '2026-07-11' },
  { id: 'usr_02', name: 'Julien Mercier', email: 'julien.mercier@bijoux.fr', role: 'Gestionnaire', lastLogin: '2026-07-10' },
  { id: 'usr_03', name: 'Sophie Nguyen', email: 'sophie.nguyen@bijoux.fr', role: 'Éditeur', lastLogin: '2026-07-08' },
];

export const PAYMENTS_SEED = [
  { id: 'pay_01', orderRef: 'CMD-24817', method: 'Carte bancaire', amount: 4200, status: 'Réglé', date: '2026-07-08' },
  { id: 'pay_02', orderRef: 'CMD-24815', method: 'PayPal', amount: 1780, status: 'Réglé', date: '2026-07-08' },
  { id: 'pay_03', orderRef: 'CMD-24810', method: 'Carte bancaire', amount: 8900, status: 'Réglé', date: '2026-07-07' },
  { id: 'pay_04', orderRef: 'CMD-24802', method: 'Virement', amount: 2650, status: 'Réglé', date: '2026-07-05' },
  { id: 'pay_05', orderRef: 'CMD-24790', method: 'Carte bancaire', amount: 1850, status: 'Remboursé', date: '2026-07-03' },
  { id: 'pay_06', orderRef: 'CMD-24785', method: 'PayPal', amount: 780, status: 'Remboursé', date: '2026-07-01' },
];

export const SETTINGS_SEED = {
  storeName: 'Maison Lumière',
  contactEmail: 'contact@bijoux.fr',
  phone: '+33 1 42 60 00 00',
  currency: 'EUR',
  vatDefault: 20,
  freeShippingThreshold: 500,
  address: '12 Place Vendôme, 75001 Paris',
};
