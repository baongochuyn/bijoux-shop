import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SmartImage from '../../components/SmartImage.jsx';
import { useProducts } from '../../stores/productStore.js';
import { toast } from '../../stores/toastStore.js';
import { formatPrice } from '../../utils/format.js';
import { CATEGORIES, PRODUCT_STATUS } from '../../data/products.js';
import { Icon } from './icons.jsx';

const STATUS_FILTERS = ['Tous', ...Object.keys(PRODUCT_STATUS)];

export default function AdminProducts() {
  const navigate = useNavigate();
  const products = useProducts((s) => s.products);
  const remove = useProducts.getState().remove;

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Tous');
  const [status, setStatus] = useState('Tous');
  const [pub, setPub] = useState('Tous');
  const [pendingDelete, setPendingDelete] = useState(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== 'Tous' && p.category !== cat) return false;
      if (status !== 'Tous' && p.status !== status) return false;
      if (pub !== 'Tous' && (p.published || 'published') !== pub) return false;
      if (needle && !`${p.name} ${p.sku}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [products, q, cat, status, pub]);

  async function confirmDelete() {
    const p = pendingDelete;
    setPendingDelete(null);
    const res = await remove(p.id);
    toast(res.ok ? `« ${p.name} » supprimé` : res.error || 'Suppression impossible');
  }

  return (
    <div className="admin-products">
      <div className="admin-toolbar">
        <div className="admin-filters">
          <div className="search-wrap">
            <Icon name="search" size={16} className="search-ico" />
            <input
              className="input admin-search"
              placeholder="Rechercher par nom ou SKU…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="Tous">Toutes catégories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>{s === 'Tous' ? 'Tous statuts' : PRODUCT_STATUS[s].label}</option>
            ))}
          </select>
          <select className="input" value={pub} onChange={(e) => setPub(e.target.value)}>
            <option value="Tous">Publication</option>
            <option value="published">Publié</option>
            <option value="draft">Brouillon</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/produits/nouveau')}>
          <Icon name="plus" size={16} /> Ajouter un produit
        </button>
      </div>

      <div className="panel admin-table-panel">
        <div className="admin-table-head">
          <span>{list.length} produit{list.length > 1 ? 's' : ''}</span>
        </div>

        {list.length === 0 ? (
          <p style={{ color: 'var(--muted)', padding: '24px 0' }}>Aucun produit ne correspond à ces filtres.</p>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>SKU</th>
                  <th>Catégorie</th>
                  <th>Prix</th>
                  <th>Stock</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-td-product">
                        <SmartImage src={p.image} alt={p.name} category={p.category} label={p.name} />
                        <div>
                          <div className="admin-td-name">{p.name}</div>
                          <div className="admin-td-sub">
                            {p.collection || '—'}
                            {p.published === 'draft' && <span className="draft-tag">Brouillon</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><code className="admin-sku">{p.sku}</code></td>
                    <td>{p.category}</td>
                    <td>
                      {p.promoPrice ? (
                        <span>
                          <span className="promo-price">{formatPrice(p.promoPrice)}</span>{' '}
                          <span className="old-price">{formatPrice(p.price)}</span>
                        </span>
                      ) : (
                        formatPrice(p.price)
                      )}
                    </td>
                    <td className={Number(p.stock) <= (Number(p.minStock) || 0) ? 'stock-warn' : ''}>
                      {Number(p.stock)}
                    </td>
                    <td>
                      <span className={`status-badge ${PRODUCT_STATUS[p.status]?.tone || 'muted'}`}>
                        {PRODUCT_STATUS[p.status]?.label || p.status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="icon-action" title="Modifier" onClick={() => navigate(`/admin/produits/${p.id}/modifier`)}>
                          <Icon name="edit" size={17} />
                        </button>
                        <button className="icon-action danger" title="Supprimer" onClick={() => setPendingDelete(p)}>
                          <Icon name="trash" size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pendingDelete && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setPendingDelete(null)}>
          <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 420 }}>
            <div className="modal-head">
              <h2>Supprimer le produit ?</h2>
              <p>« {pendingDelete.name} » sera retiré du catalogue et de la boutique.</p>
            </div>
            <div className="modal-body" style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost btn-block" onClick={() => setPendingDelete(null)}>Annuler</button>
              <button className="btn btn-primary btn-block" onClick={confirmDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
