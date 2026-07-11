import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { useProducts, selectPublic } from '../stores/productStore.js';
import { CATEGORIES } from '../data/products.js';

const SORTS = {
  featured: 'En vedette',
  'price-asc': 'Prix croissant',
  'price-desc': 'Prix décroissant',
  rating: 'Les mieux notés',
};

export default function Boutique() {
  const [params, setParams] = useSearchParams();
  const products = useProducts(selectPublic);
  const status = useProducts((s) => s.status);
  const cat = params.get('cat') || 'Tous';
  const [sort, setSort] = useState('featured');

  const setCat = (c) => {
    if (c === 'Tous') params.delete('cat');
    else params.set('cat', c);
    setParams(params, { replace: true });
  };

  const list = useMemo(() => {
    let out = cat === 'Tous' ? products : products.filter((p) => p.category === cat);
    out = [...out];
    if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') out.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return out;
  }, [products, cat, sort]);

  return (
    <div className="page section">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">La Boutique</div>
          <h2 className="section-title">{cat === 'Tous' ? 'Toutes nos créations' : cat}</h2>
        </div>

        <div className="filters">
          <button className={`chip ${cat === 'Tous' ? 'active' : ''}`} onClick={() => setCat('Tous')}>
            Tous
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <span style={{ color: 'var(--muted)', fontSize: 14 }}>
            {status === 'loading' ? 'Chargement…' : `${list.length} article${list.length > 1 ? 's' : ''}`}
          </span>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 0 }}>
            <span style={{ fontSize: 13 }}>Trier par</span>
            <select className="input" style={{ width: 'auto', padding: '8px 12px' }} value={sort} onChange={(e) => setSort(e.target.value)}>
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
        </div>

        {status === 'loading' ? (
          <div className="grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card">
                <div className="skeleton" style={{ aspectRatio: '1 / 1' }} />
                <div className="card-body">
                  <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 10 }} />
                  <div className="skeleton" style={{ height: 22, width: '80%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="empty">
            <div className="em-icon">💎</div>
            <h2>Aucun article</h2>
            <p>Aucune pièce ne correspond à cette sélection pour le moment.</p>
          </div>
        ) : (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
