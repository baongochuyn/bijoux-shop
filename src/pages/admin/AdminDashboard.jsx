import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../stores/productStore.js';
import { api } from '../../api/fakeApi.js';
import { formatPrice } from '../../utils/format.js';
import { CATEGORIES, PRODUCT_STATUS } from '../../data/products.js';
import { Icon } from './icons.jsx';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const products = useProducts((s) => s.products);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let alive = true;
    api.fetchAdminStats(products).then((res) => {
      if (alive && res.ok) setStats(res.data);
    });
    return () => { alive = false; };
  }, [products]);

  const byCategory = CATEGORIES.map((c) => ({
    category: c,
    count: products.filter((p) => p.category === c).length,
  }));
  const maxCat = Math.max(1, ...byCategory.map((c) => c.count));
  const lowStock = products
    .filter((p) => Number(p.stock) <= (Number(p.minStock) || 0))
    .slice(0, 6);

  const cards = [
    { label: 'Produits au catalogue', value: stats?.totalProducts ?? '—', hint: `${stats?.published ?? 0} publiés · ${stats?.drafts ?? 0} brouillons` },
    { label: 'Chiffre d’affaires (mois)', value: stats ? formatPrice(stats.monthRevenue) : '—', hint: 'Données fictives' },
    { label: 'Commandes en attente', value: stats?.pendingOrders ?? '—', hint: `${stats?.ordersToday ?? 0} aujourd’hui` },
    { label: 'Alertes stock', value: stats?.lowStock ?? '—', hint: `${stats?.outOfStock ?? 0} en rupture`, tone: (stats?.lowStock ?? 0) > 0 ? 'danger' : 'success' },
  ];

  return (
    <div className="admin-dash">
      <div className="kpi-grid">
        {cards.map((c) => (
          <div className={`kpi ${c.tone || ''}`} key={c.label}>
            <div className="kpi-label">{c.label}</div>
            <div className="kpi-value">{c.value}</div>
            <div className="kpi-hint">{c.hint}</div>
          </div>
        ))}
      </div>

      <div className="admin-cols">
        <div className="panel">
          <h2>Répartition par catégorie</h2>
          <p className="sub">Nombre de pièces par famille de produits.</p>
          <div className="bar-list">
            {byCategory.map((c) => (
              <div className="bar-row" key={c.category}>
                <span className="bar-name">{c.category}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(c.count / maxCat) * 100}%` }} />
                </div>
                <span className="bar-count">{c.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h2>Alertes de stock</h2>
          <p className="sub">Pièces au niveau ou sous le seuil minimum.</p>
          {lowStock.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>Aucune alerte — tous les stocks sont sains. ✓</p>
          ) : (
            <div className="mini-list">
              {lowStock.map((p) => (
                <button className="mini-row" key={p.id} onClick={() => navigate(`/admin/produits/${p.id}/modifier`)}>
                  <span className="mini-row-name">{p.name}</span>
                  <span className={`status-badge ${PRODUCT_STATUS[p.status]?.tone || 'muted'}`}>
                    {Number(p.stock)} en stock
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel admin-cta">
        <div>
          <h2>Enrichir le catalogue</h2>
          <p className="sub">Ajoutez une nouvelle création avec validation complète des champs.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/produits/nouveau')}>
          <Icon name="plus" size={16} /> Ajouter un produit
        </button>
      </div>
    </div>
  );
}
