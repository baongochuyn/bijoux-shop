/**
 * Admin sidebar configuration. A single source of truth reused by the
 * sidebar (rendering) and the topbar (deriving the current page title).
 * `ready: true` marks the sections that are actually wired up; everything
 * else falls through to the "Bientôt disponible" placeholder.
 */
export const ADMIN_MENU = [
  { icon: 'dashboard', label: 'Tableau de bord', to: '/admin', end: true, ready: true },
  {
    icon: 'gem',
    label: 'Produits',
    children: [
      { label: 'Produits', to: '/admin/produits', ready: true },
      { label: 'Catégories', to: '/admin/categories', ready: true },
      { label: 'Marques', to: '/admin/marques', ready: true },
      { label: 'Variantes', to: '/admin/variantes', ready: true },
      { label: 'Stock', to: '/admin/stock', ready: true },
    ],
  },
  {
    icon: 'bag',
    label: 'Commandes',
    children: [
      { label: 'Toutes les commandes', to: '/admin/commandes', ready: true },
      { label: 'En attente', to: '/admin/commandes/en-attente', ready: true },
      { label: 'En préparation', to: '/admin/commandes/en-preparation', ready: true },
      { label: 'Expédiées', to: '/admin/commandes/expediees', ready: true },
      { label: 'Livrées', to: '/admin/commandes/livrees', ready: true },
      { label: 'Annulées', to: '/admin/commandes/annulees', ready: true },
      { label: 'Retours', to: '/admin/commandes/retours', ready: true },
    ],
  },
  { icon: 'clients', label: 'Clients', to: '/admin/clients', ready: true },
  { icon: 'tag', label: 'Promotions', to: '/admin/promotions', ready: true },
  { icon: 'star', label: 'Avis', to: '/admin/avis', ready: true },
  { icon: 'truck', label: 'Livraison', to: '/admin/livraison', ready: true },
  { icon: 'card', label: 'Paiements', to: '/admin/paiements', ready: true },
  { icon: 'chart', label: 'Rapports', to: '/admin/rapports', ready: true },
  { icon: 'shield', label: 'Utilisateurs', to: '/admin/utilisateurs', ready: true },
  { icon: 'settings', label: 'Paramètres', to: '/admin/parametres', ready: true },
];

/** Best-effort page title for the current pathname. */
export function titleForPath(pathname) {
  if (pathname.startsWith('/admin/produits/nouveau')) return 'Ajouter un produit';
  if (/\/admin\/produits\/.+\/modifier/.test(pathname)) return 'Modifier un produit';

  let best = null;
  for (const item of ADMIN_MENU) {
    if (item.to && (item.end ? pathname === item.to : pathname.startsWith(item.to))) {
      if (!best || item.to.length > best.to.length) best = item;
    }
    for (const child of item.children || []) {
      if (pathname === child.to || pathname.startsWith(child.to + '/')) {
        if (!best || child.to.length > best.to.length) best = child;
      }
    }
  }
  return best?.label || 'Administration';
}
