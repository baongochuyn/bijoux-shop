import { useEffect, useState } from 'react';
import { api } from '../../api/fakeApi.js';
import { useProducts } from '../../stores/productStore.js';
import { toast } from '../../stores/toastStore.js';
import { formatPrice } from '../../utils/format.js';
import { CATEGORIES } from '../../data/products.js';
import { ORDER_STATUS } from '../../data/adminData.js';
import { useCollection, useConfirm, Section, DataTable, StatusPill } from './adminUi.jsx';
import { Icon } from './icons.jsx';

function Stars({ n }) {
  return (
    <span className="stars-row">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={13} className={i < n ? 'star-on' : 'star-off'} />
      ))}
    </span>
  );
}

/* ---------------- Clients ---------------- */
export function AdminCustomers() {
  const { rows, loading } = useCollection('customers');
  const columns = [
    { key: 'name', label: 'Client', render: (c) => <div><div className="admin-td-name">{c.firstName} {c.lastName}</div><div className="admin-td-sub">{c.email}</div></div> },
    { key: 'phone', label: 'Téléphone' },
    { key: 'ordersCount', label: 'Commandes', align: 'right' },
    { key: 'totalSpent', label: 'Total dépensé', align: 'right', render: (c) => formatPrice(c.totalSpent) },
    { key: 'since', label: 'Client depuis' },
  ];
  return (
    <Section title="Clients" subtitle="Base de clientèle de la maison.">
      <DataTable columns={columns} rows={rows} loading={loading} />
    </Section>
  );
}

/* ---------------- Promotions ---------------- */
export function AdminPromotions() {
  const { rows, loading, reload } = useCollection('promotions');
  const { confirm, dialog } = useConfirm();
  const [code, setCode] = useState('');
  const [type, setType] = useState('percent');
  const [value, setValue] = useState('');

  const add = async () => {
    const c = code.trim().toUpperCase();
    const v = Number(value);
    if (c.length < 3) { toast('Code trop court.'); return; }
    if (!v || v <= 0) { toast('Valeur invalide.'); return; }
    if (type === 'percent' && v > 100) { toast('Un pourcentage ne peut dépasser 100.'); return; }
    if ((rows || []).some((p) => p.code === c)) { toast('Ce code existe déjà.'); return; }
    const res = await api.insert('promotions', { code: c, type, value: v, active: true, expires: '2027-01-01' });
    if (res.ok) { toast('Promotion créée.'); setCode(''); setValue(''); reload(); }
  };
  const toggle = async (p) => { await api.patch('promotions', p.id, { active: !p.active }); reload(); };
  const askDelete = (p) => confirm({
    title: 'Supprimer la promotion ?',
    message: `Le code « ${p.code} » sera supprimé.`,
    onConfirm: async () => { await api.removeFrom('promotions', p.id); reload(); },
  });

  const columns = [
    { key: 'code', label: 'Code', render: (p) => <code className="admin-sku">{p.code}</code> },
    { key: 'value', label: 'Remise', render: (p) => (p.type === 'percent' ? `−${p.value} %` : `−${formatPrice(p.value)}`) },
    { key: 'expires', label: 'Expire le' },
    { key: 'active', label: 'État', render: (p) => <StatusPill tone={p.active ? 'success' : 'muted'}>{p.active ? 'Active' : 'Inactive'}</StatusPill> },
    {
      key: 'actions', label: '', align: 'right',
      render: (p) => (
        <div className="admin-row-actions">
          <button className="link-edit" onClick={() => toggle(p)}>{p.active ? 'Désactiver' : 'Activer'}</button>
          <button className="icon-action danger" title="Supprimer" onClick={() => askDelete(p)}><Icon name="trash" size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <Section title="Promotions" subtitle="Codes de réduction de la boutique."
      actions={
        <div className="inline-add">
          <input className="input" placeholder="CODE" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="percent">%</option>
            <option value="fixed">€</option>
          </select>
          <input className="input mini-num" inputMode="numeric" placeholder="Valeur" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ''))} onKeyDown={(e) => e.key === 'Enter' && add()} />
          <button className="btn btn-primary btn-sm" onClick={add}><Icon name="plus" size={15} /> Créer</button>
        </div>
      }>
      <DataTable columns={columns} rows={rows} loading={loading} />
      {dialog}
    </Section>
  );
}

/* ---------------- Avis ---------------- */
export function AdminReviews() {
  const { rows, loading, reload } = useCollection('reviews');
  const { confirm, dialog } = useConfirm();
  const approve = async (r) => { await api.patch('reviews', r.id, { status: 'approved' }); toast('Avis approuvé.'); reload(); };
  const askDelete = (r) => confirm({
    title: 'Supprimer l’avis ?',
    message: `L’avis de ${r.author} sur « ${r.product} » sera supprimé.`,
    onConfirm: async () => { await api.removeFrom('reviews', r.id); reload(); },
  });

  const columns = [
    { key: 'product', label: 'Produit', render: (r) => <div><div className="admin-td-name">{r.product}</div><div className="admin-td-sub">{r.author} · {r.date}</div></div> },
    { key: 'rating', label: 'Note', render: (r) => <Stars n={r.rating} /> },
    { key: 'comment', label: 'Commentaire', render: (r) => <span className="review-comment">{r.comment}</span> },
    { key: 'status', label: 'État', render: (r) => <StatusPill tone={r.status === 'approved' ? 'success' : 'warn'}>{r.status === 'approved' ? 'Approuvé' : 'En attente'}</StatusPill> },
    {
      key: 'actions', label: '', align: 'right',
      render: (r) => (
        <div className="admin-row-actions">
          {r.status !== 'approved' && <button className="link-edit" onClick={() => approve(r)}>Approuver</button>}
          <button className="icon-action danger" title="Supprimer" onClick={() => askDelete(r)}><Icon name="trash" size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <Section title="Avis" subtitle="Modération des avis clients.">
      <DataTable columns={columns} rows={rows} loading={loading} />
      {dialog}
    </Section>
  );
}

/* ---------------- Paiements ---------------- */
export function AdminPayments() {
  const { rows, loading } = useCollection('payments');
  const columns = [
    { key: 'orderRef', label: 'Commande', render: (p) => <code className="admin-sku">{p.orderRef}</code> },
    { key: 'method', label: 'Moyen' },
    { key: 'amount', label: 'Montant', align: 'right', render: (p) => formatPrice(p.amount) },
    { key: 'status', label: 'État', render: (p) => <StatusPill tone={p.status === 'Réglé' ? 'success' : 'muted'}>{p.status}</StatusPill> },
    { key: 'date', label: 'Date' },
  ];
  return (
    <Section title="Paiements" subtitle="Transactions enregistrées.">
      <DataTable columns={columns} rows={rows} loading={loading} />
    </Section>
  );
}

/* ---------------- Utilisateurs (comptes admin) ---------------- */
export function AdminUsers() {
  const { rows, loading } = useCollection('adminUsers');
  const columns = [
    { key: 'name', label: 'Nom' },
    { key: 'email', label: 'E-mail' },
    { key: 'role', label: 'Rôle', render: (u) => <StatusPill tone={u.role === 'Administrateur' ? 'success' : 'muted'}>{u.role}</StatusPill> },
    { key: 'lastLogin', label: 'Dernière connexion' },
  ];
  return (
    <Section title="Utilisateurs" subtitle="Comptes ayant accès au back-office.">
      <DataTable columns={columns} rows={rows} loading={loading} />
    </Section>
  );
}

/* ---------------- Rapports ---------------- */
export function AdminReports() {
  const products = useProducts((s) => s.products);
  const { rows: orders } = useCollection('orders');
  const revenue = (orders || []).filter((o) => o.status === 'livree').reduce((s, o) => s + o.total, 0);

  const byStatus = Object.entries(ORDER_STATUS).map(([k, v]) => ({ ...v, key: k, count: (orders || []).filter((o) => o.status === k).length }));
  const maxStatus = Math.max(1, ...byStatus.map((s) => s.count));
  const byCat = CATEGORIES.map((c) => ({ c, n: products.filter((p) => p.category === c).length }));
  const maxCat = Math.max(1, ...byCat.map((x) => x.n));

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi"><div className="kpi-label">Produits</div><div className="kpi-value">{products.length}</div><div className="kpi-hint">au catalogue</div></div>
        <div className="kpi"><div className="kpi-label">Commandes</div><div className="kpi-value">{orders?.length ?? '—'}</div><div className="kpi-hint">toutes périodes</div></div>
        <div className="kpi success"><div className="kpi-label">CA livré</div><div className="kpi-value">{formatPrice(revenue)}</div><div className="kpi-hint">commandes livrées</div></div>
        <div className="kpi"><div className="kpi-label">Panier moyen</div><div className="kpi-value">{formatPrice(orders?.length ? (orders.reduce((s, o) => s + o.total, 0) / orders.length) : 0)}</div><div className="kpi-hint">toutes commandes</div></div>
      </div>
      <div className="admin-cols">
        <div className="panel">
          <h2>Commandes par statut</h2>
          <p className="sub">Répartition du carnet de commandes.</p>
          <div className="bar-list">
            {byStatus.map((s) => (
              <div className="bar-row" key={s.key}>
                <span className="bar-name">{s.label}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(s.count / maxStatus) * 100}%` }} /></div>
                <span className="bar-count">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h2>Produits par catégorie</h2>
          <p className="sub">Profondeur de l’assortiment.</p>
          <div className="bar-list">
            {byCat.map((x) => (
              <div className="bar-row" key={x.c}>
                <span className="bar-name">{x.c}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(x.n / maxCat) * 100}%` }} /></div>
                <span className="bar-count">{x.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Livraison ---------------- */
const SHIPPING_METHODS = [
  { id: 'shp_01', name: 'Coursier sécurisé', zone: 'Paris intra-muros', delay: 'Jour même', price: 0 },
  { id: 'shp_02', name: 'Express assuré', zone: 'France métropolitaine', delay: '24–48 h', price: 0 },
  { id: 'shp_03', name: 'Standard suivi', zone: 'France métropolitaine', delay: '3–5 j', price: 0 },
  { id: 'shp_04', name: 'International assuré', zone: 'Union Européenne', delay: '4–7 j', price: 45 },
  { id: 'shp_05', name: 'International Premium', zone: 'Reste du monde', delay: '5–10 j', price: 90 },
];

export function AdminShipping() {
  const columns = [
    { key: 'name', label: 'Méthode', render: (m) => <span className="admin-td-name">{m.name}</span> },
    { key: 'zone', label: 'Zone' },
    { key: 'delay', label: 'Délai' },
    { key: 'price', label: 'Tarif', align: 'right', render: (m) => (m.price === 0 ? <StatusPill tone="success">Offerte</StatusPill> : formatPrice(m.price)) },
  ];
  return (
    <Section title="Livraison" subtitle="Méthodes et zones d’expédition — livraison offerte dès 500 € en France.">
      <DataTable columns={columns} rows={SHIPPING_METHODS} loading={false} />
    </Section>
  );
}

/* ---------------- Paramètres ---------------- */
export function AdminSettings() {
  const [form, setForm] = useState(null);
  const [original, setOriginal] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    api.getSettings().then((res) => { if (alive && res.ok) { setForm(res.data); setOriginal(res.data); } });
    return () => { alive = false; };
  }, []);

  if (!form) return <p className="admin-loading">Chargement…</p>;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const dirty = JSON.stringify(form) !== JSON.stringify(original);

  const save = async (e) => {
    e.preventDefault();
    if (!dirty) return;
    setSaving(true);
    const res = await api.saveSettings(form);
    setSaving(false);
    if (res.ok) { setOriginal(res.data); toast('Paramètres enregistrés.'); }
    else toast('Erreur');
  };

  return (
    <Section title="Paramètres" subtitle="Informations générales de la boutique.">
      <form onSubmit={save} className="settings-form" noValidate>
        <div className="field row-2">
          <div><label>Nom de la boutique</label><input className="input" value={form.storeName} onChange={(e) => set('storeName', e.target.value)} /></div>
          <div><label>E-mail de contact</label><input className="input" value={form.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} /></div>
        </div>
        <div className="field row-2">
          <div><label>Téléphone</label><input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
          <div><label>Devise</label>
            <select className="input" value={form.currency} onChange={(e) => set('currency', e.target.value)}>
              <option value="EUR">EUR (€)</option><option value="USD">USD ($)</option><option value="GBP">GBP (£)</option>
            </select>
          </div>
        </div>
        <div className="field row-2">
          <div><label>TVA par défaut (%)</label><input className="input" inputMode="numeric" value={form.vatDefault} onChange={(e) => set('vatDefault', e.target.value.replace(/[^\d]/g, ''))} /></div>
          <div><label>Livraison offerte dès (€)</label><input className="input" inputMode="numeric" value={form.freeShippingThreshold} onChange={(e) => set('freeShippingThreshold', e.target.value.replace(/[^\d]/g, ''))} /></div>
        </div>
        <div className="field"><label>Adresse</label><input className="input" value={form.address} onChange={(e) => set('address', e.target.value)} /></div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={!dirty || saving}>{saving ? <span className="spinner" /> : 'Enregistrer'}</button>
        </div>
      </form>
    </Section>
  );
}
