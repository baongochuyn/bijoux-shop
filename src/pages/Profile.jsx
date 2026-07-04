import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SmartImage from '../components/SmartImage.jsx';
import { useAuth } from '../stores/authStore.js';
import { useProducts } from '../stores/productStore.js';
import { toast } from '../stores/toastStore.js';
import { CATEGORIES } from '../data/products.js';
import { formatPrice } from '../utils/format.js';
import { validateRequired } from '../utils/validation.js';

export default function Profile() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const logout = useAuth.getState().logout;
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState('info');

  useEffect(() => {
    if (!user) navigate('/', { replace: true });
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="page section">
      <div className="container">
        <div className="section-head" style={{ textAlign: 'left', marginBottom: 32 }}>
          <div className="eyebrow">Espace personnel</div>
          <h2 className="section-title">Bonjour, {user.firstName}</h2>
        </div>

        <div className="profile-layout">
          <nav className="profile-nav">
            <button className={tab === 'info' ? 'active' : ''} onClick={() => setTab('info')}>Mes informations</button>
            <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Mes commandes</button>
            {isAdmin && (
              <button className={tab === 'assets' ? 'active' : ''} onClick={() => setTab('assets')}>
                Gestion des assets
              </button>
            )}
            <button onClick={() => { logout(); navigate('/'); }}>Se déconnecter</button>
          </nav>

          <div>
            {tab === 'info' && <InfoPanel user={user} isAdmin={isAdmin} />}
            {tab === 'orders' && <OrdersPanel navigate={navigate} />}
            {tab === 'assets' && isAdmin && <AssetsPanel />}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoPanel({ user, isAdmin }) {
  return (
    <div className="panel">
      <h2>Mes informations</h2>
      <p className="sub">Vos coordonnées enregistrées.</p>
      <div style={{ marginBottom: 22 }}>
        <span className={`badge ${isAdmin ? 'admin' : ''}`}>{isAdmin ? 'Administrateur' : 'Client'}</span>
      </div>
      <div className="info-grid">
        <div><div className="k">Prénom</div><div className="v">{user.firstName}</div></div>
        <div><div className="k">Nom</div><div className="v">{user.lastName}</div></div>
        <div><div className="k">E-mail</div><div className="v">{user.email}</div></div>
        <div><div className="k">Téléphone</div><div className="v">{user.phone || '—'}</div></div>
      </div>
    </div>
  );
}

function OrdersPanel({ navigate }) {
  return (
    <div className="panel">
      <h2>Mes commandes</h2>
      <p className="sub">L’historique de vos achats.</p>
      <div className="empty" style={{ padding: '40px 0' }}>
        <div className="em-icon">📦</div>
        <p>Aucune commande pour le moment.</p>
        <button className="btn btn-outline" onClick={() => navigate('/boutique')}>Découvrir la boutique</button>
      </div>
    </div>
  );
}

function AssetsPanel() {
  const products = useProducts((s) => s.products);
  const { addProduct, removeProduct } = useProducts.getState();
  const adminProducts = products.filter((p) => p.adminAdded);

  const [form, setForm] = useState({
    name: '',
    category: CATEGORIES[0],
    price: '',
    material: '',
    stone: '',
    description: '',
    image: '',
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  function validate() {
    const e = {};
    e.name = validateRequired(form.name, 'Le nom');
    e.material = validateRequired(form.material, 'La matière');
    e.description = validateRequired(form.description, 'La description');
    const price = Number(form.price);
    if (!form.price) e.price = 'Le prix est requis.';
    else if (Number.isNaN(price) || price <= 0) e.price = 'Prix invalide.';
    return e;
  }

  function submit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    const slug = form.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    addProduct({
      id: `${slug || 'produit'}-${Date.now()}`,
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      material: form.material.trim(),
      stone: form.stone.trim() || null,
      description: form.description.trim(),
      image: form.image.trim(),
      stock: 10,
      rating: 5,
      reviews: 0,
    });
    toast(`« ${form.name.trim()} » ajouté au catalogue`);
    setForm({ name: '', category: CATEGORIES[0], price: '', material: '', stone: '', description: '', image: '' });
    setErrors({});
  }

  return (
    <>
      <div className="panel" style={{ marginBottom: 24 }}>
        <h2>Ajouter une création</h2>
        <p className="sub">Réservé aux administrateurs. La pièce apparaîtra aussitôt dans la boutique.</p>
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label>Nom <span className="req">*</span></label>
            <input className={`input ${errors.name ? 'error' : ''}`} value={form.name}
              onChange={(e) => set('name', e.target.value)} placeholder="Bague Aurore" />
            {errors.name && <div className="err">⚠ {errors.name}</div>}
          </div>
          <div className="field row-2">
            <div>
              <label>Catégorie <span className="req">*</span></label>
              <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label>Prix (€) <span className="req">*</span></label>
              <input className={`input ${errors.price ? 'error' : ''}`} value={form.price}
                onChange={(e) => set('price', e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" placeholder="1500" />
              {errors.price && <div className="err">⚠ {errors.price}</div>}
            </div>
          </div>
          <div className="field row-2">
            <div>
              <label>Matière <span className="req">*</span></label>
              <input className={`input ${errors.material ? 'error' : ''}`} value={form.material}
                onChange={(e) => set('material', e.target.value)} placeholder="Or blanc 18 carats" />
              {errors.material && <div className="err">⚠ {errors.material}</div>}
            </div>
            <div>
              <label>Pierre</label>
              <input className="input" value={form.stone} onChange={(e) => set('stone', e.target.value)} placeholder="Diamant 0,40 ct" />
            </div>
          </div>
          <div className="field">
            <label>Description <span className="req">*</span></label>
            <textarea className={`input ${errors.description ? 'error' : ''}`} rows={3} value={form.description}
              onChange={(e) => set('description', e.target.value)} placeholder="Décrivez la pièce…" style={{ resize: 'vertical' }} />
            {errors.description && <div className="err">⚠ {errors.description}</div>}
          </div>
          <div className="field">
            <label>URL de l’image</label>
            <input className="input" value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="https://… (optionnel — un visuel élégant sera généré sinon)" />
          </div>
          <button type="submit" className="btn btn-primary">Ajouter au catalogue</button>
        </form>
      </div>

      <div className="panel">
        <h2>Créations ajoutées ({adminProducts.length})</h2>
        <p className="sub">Pièces que vous avez publiées.</p>
        {adminProducts.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>Aucune pièce ajoutée pour l’instant.</p>
        ) : (
          adminProducts.map((p) => (
            <div className="admin-product-row" key={p.id}>
              <SmartImage src={p.image} alt={p.name} category={p.category} label={p.name} />
              <div>
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{p.category}</div>
              </div>
              <div className="price" style={{ fontSize: 18 }}>{formatPrice(p.price)}</div>
              <button className="link-danger" onClick={() => { removeProduct(p.id); toast(`« ${p.name} » retiré`); }}>
                Supprimer
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}
