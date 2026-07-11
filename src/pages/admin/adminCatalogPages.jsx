import { useState } from 'react';
import { useProducts } from '../../stores/productStore.js';
import { api } from '../../api/fakeApi.js';
import { toast } from '../../stores/toastStore.js';
import { PRODUCT_STATUS } from '../../data/products.js';
import { useCollection, useEditableCollection, useConfirm, Section, DataTable, StatusPill, SaveBar } from './adminUi.jsx';
import { Icon } from './icons.jsx';

const slugify = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/* ---------------- Catégories ---------------- */
export function AdminCategories() {
  const { rows, loading, reload } = useCollection('categories');
  const products = useProducts((s) => s.products);
  const { confirm, dialog } = useConfirm();
  const [name, setName] = useState('');

  const add = async () => {
    const n = name.trim();
    if (n.length < 2) { toast('Nom de catégorie trop court.'); return; }
    if ((rows || []).some((c) => c.name.toLowerCase() === n.toLowerCase())) { toast('Catégorie déjà présente.'); return; }
    const res = await api.insert('categories', { name: n, slug: slugify(n) });
    if (res.ok) { toast('Catégorie ajoutée.'); setName(''); reload(); }
  };
  const askDelete = (c) => confirm({
    title: 'Supprimer la catégorie ?',
    message: `« ${c.name} » sera retirée de la liste.`,
    onConfirm: async () => { await api.removeFrom('categories', c.id); reload(); },
  });

  const columns = [
    { key: 'name', label: 'Nom' },
    { key: 'slug', label: 'Slug', render: (r) => <code className="admin-sku">{r.slug}</code> },
    { key: 'count', label: 'Produits', align: 'right', render: (r) => products.filter((p) => p.category === r.name).length },
    { key: 'actions', label: '', align: 'right', render: (r) => <button className="icon-action danger" title="Supprimer" onClick={() => askDelete(r)}><Icon name="trash" size={16} /></button> },
  ];

  return (
    <Section title="Catégories" subtitle="Familles de produits de la boutique."
      actions={<div className="inline-add"><input className="input" placeholder="Nouvelle catégorie" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /><button className="btn btn-primary btn-sm" onClick={add}><Icon name="plus" size={15} /> Ajouter</button></div>}>
      <DataTable columns={columns} rows={rows} loading={loading} />
      {dialog}
    </Section>
  );
}

/* ---------------- Marques ---------------- */
export function AdminBrands() {
  const { rows, loading, reload } = useCollection('brands');
  const { confirm, dialog } = useConfirm();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');

  const add = async () => {
    const n = name.trim();
    if (n.length < 2) { toast('Nom de marque trop court.'); return; }
    if (n.length > 50) { toast('Maximum 50 caractères.'); return; }
    const res = await api.insert('brands', { name: n, country: country.trim() || '—' });
    if (res.ok) { toast('Marque ajoutée.'); setName(''); setCountry(''); reload(); }
  };
  const askDelete = (b) => confirm({
    title: 'Supprimer la marque ?',
    message: `« ${b.name} » sera retirée de la liste.`,
    onConfirm: async () => { await api.removeFrom('brands', b.id); reload(); },
  });

  const columns = [
    { key: 'name', label: 'Marque' },
    { key: 'country', label: 'Pays' },
    { key: 'actions', label: '', align: 'right', render: (r) => <button className="icon-action danger" title="Supprimer" onClick={() => askDelete(r)}><Icon name="trash" size={16} /></button> },
  ];

  return (
    <Section title="Marques" subtitle="Maisons et créateurs référencés."
      actions={<div className="inline-add"><input className="input" placeholder="Marque" value={name} onChange={(e) => setName(e.target.value)} /><input className="input" placeholder="Pays" value={country} onChange={(e) => setCountry(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /><button className="btn btn-primary btn-sm" onClick={add}><Icon name="plus" size={15} /> Ajouter</button></div>}>
      <DataTable columns={columns} rows={rows} loading={loading} />
      {dialog}
    </Section>
  );
}

/* ---------------- Variantes (configurable) ---------------- */
export function AdminVariants() {
  const { draft, setDraft, dirty, saving, loading, save, reset } = useEditableCollection('variants');
  const [inputs, setInputs] = useState({});

  const addSize = (v) => {
    const val = (inputs[v.id] || '').trim();
    if (!val) return;
    if (v.sizes.includes(val)) { toast('Cette valeur existe déjà.'); return; }
    setDraft((d) => d.map((x) => (x.id === v.id ? { ...x, sizes: [...x.sizes, val] } : x)));
    setInputs((s) => ({ ...s, [v.id]: '' }));
  };
  const removeSize = (v, sz) => setDraft((d) => d.map((x) => (x.id === v.id ? { ...x, sizes: x.sizes.filter((s) => s !== sz) } : x)));
  const toggleReq = (v) => setDraft((d) => d.map((x) => (x.id === v.id ? { ...x, requiresSize: !x.requiresSize } : x)));

  if (loading) return <p className="admin-loading">Chargement…</p>;

  return (
    <Section title="Variantes" subtitle="Tailles autorisées par catégorie. Ces valeurs alimentent le formulaire produit.">
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} />
      <div className="variant-grid">
        {draft.map((v) => (
          <div className="variant-card" key={v.id}>
            <div className="variant-card-head">
              <span>{v.category}</span>
              <label className="req-toggle">
                <input type="checkbox" checked={v.requiresSize} onChange={() => toggleReq(v)} />
                <span>Obligatoire</span>
              </label>
            </div>
            <div className="variant-label">{v.sizeLabel}</div>
            <div className="chip-input">
              {v.sizes.map((s) => (
                <span className="var-chip" key={s}>{s}<button type="button" onClick={() => removeSize(v, s)}><Icon name="close" size={12} /></button></span>
              ))}
              <input value={inputs[v.id] || ''} onChange={(e) => setInputs((st) => ({ ...st, [v.id]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSize(v); } }} placeholder="+ Valeur (Entrée)" />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------------- Stock (édition groupée) ---------------- */
export function AdminStock() {
  const products = useProducts((s) => s.products);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);

  const dirtyRows = products.filter((p) => draft[p.id] !== undefined && draft[p.id] !== String(p.stock));
  const dirty = dirtyRows.length > 0;

  const save = async () => {
    setSaving(true);
    const updated = products.map((p) => {
      if (draft[p.id] === undefined) return p;
      const qty = Math.max(0, Number(draft[p.id]) || 0);
      let status = p.status;
      if (qty === 0) status = 'OUT_OF_STOCK';
      else if (status === 'OUT_OF_STOCK') status = 'ACTIVE';
      return { ...p, stock: qty, status };
    });
    const res = await api.saveCollection('products', updated);
    setSaving(false);
    if (res.ok) {
      useProducts.setState({ products: res.data });
      toast(`${dirtyRows.length} stock(s) enregistré(s).`);
      setDraft({});
    }
  };
  const reset = () => setDraft({});

  const low = products.filter((p) => Number(p.stock) <= (Number(p.minStock) || 0)).length;
  const isDirty = (p) => draft[p.id] !== undefined && draft[p.id] !== String(p.stock);

  const columns = [
    { key: 'name', label: 'Produit', render: (p) => <div><div className="admin-td-name">{p.name}</div><div className="admin-td-sub"><code className="admin-sku">{p.sku}</code></div></div> },
    { key: 'minStock', label: 'Seuil', align: 'right', render: (p) => p.minStock ?? 0 },
    {
      key: 'stock', label: 'Quantité', align: 'right',
      render: (p) => (
        <input className={`input stock-input ${isDirty(p) ? 'dirty' : ''}`} inputMode="numeric" value={draft[p.id] ?? String(p.stock)}
          onChange={(e) => setDraft((d) => ({ ...d, [p.id]: e.target.value.replace(/[^\d]/g, '') }))} />
      ),
    },
    { key: 'status', label: 'Statut', render: (p) => <StatusPill tone={PRODUCT_STATUS[p.status]?.tone}>{PRODUCT_STATUS[p.status]?.label}</StatusPill> },
  ];

  return (
    <Section title="Stock" subtitle={`${products.length} références · ${low} en alerte. Modifiez les quantités puis enregistrez.`}>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} />
      <DataTable columns={columns} rows={products} loading={false} />
    </Section>
  );
}
