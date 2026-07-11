import { Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { useProducts, selectPublic } from '../stores/productStore.js';
import { CATEGORIES } from '../data/products.js';

const CAT_ICONS = {
  Bagues: '💍',
  Colliers: '📿',
  Bracelets: '⭕',
  "Boucles d'oreilles": '✨',
  Montres: '⌚',
};

export default function Home() {
  const navigate = useNavigate();
  const products = useProducts(selectPublic);
  const status = useProducts((s) => s.status);
  const featured = products.slice(0, 8);

  return (
    <div className="page">
      {/* hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="eyebrow">Collection Éternelle 2026</div>
          <h1>L’art de la lumière</h1>
          <p>
            Des pièces d’exception façonnées main à Paris. Diamants, or et pierres
            précieuses pour sublimer chaque instant.
          </p>
          <button className="btn btn-gold" onClick={() => navigate('/boutique')}>
            Découvrir la collection
          </button>
        </div>
      </section>

      {/* categories */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Explorer</div>
            <h2 className="section-title">Nos univers</h2>
          </div>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <Link key={c} to={`/boutique?cat=${encodeURIComponent(c)}`} className="cat-chip">
                <span className="ring" aria-hidden="true">{CAT_ICONS[c]}</span>
                <span>{c}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* featured */}
      <section className="section" style={{ background: 'var(--cream-2)' }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Sélection</div>
            <h2 className="section-title">Pièces emblématiques</h2>
          </div>

          {status === 'loading' && (
            <div className="grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card">
                  <div className="skeleton" style={{ aspectRatio: '1 / 1' }} />
                  <div className="card-body">
                    <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 10 }} />
                    <div className="skeleton" style={{ height: 22, width: '80%', marginBottom: 10 }} />
                    <div className="skeleton" style={{ height: 14, width: '60%' }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {status !== 'loading' && (
            <div className="grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <button className="btn btn-outline" onClick={() => navigate('/boutique')}>
              Voir toute la boutique
            </button>
          </div>
        </div>
      </section>

      {/* promise strip */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="cats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {[
              ['🚚', 'Livraison offerte', 'Sous 48h, assurée et suivie'],
              ['🎁', 'Écrin signé', 'Chaque commande sublimée'],
              ['♻️', 'Retour 30 jours', 'Satisfait ou remboursé'],
              ['🛡️', 'Garantie à vie', 'Sur toutes nos créations'],
            ].map(([ic, t, s]) => (
              <div key={t} className="cat-chip" style={{ cursor: 'default' }}>
                <span className="ring" aria-hidden="true">{ic}</span>
                <span style={{ fontWeight: 500, color: 'var(--ink)' }}>{t}</span>
                <span style={{ fontSize: 12, textTransform: 'none', letterSpacing: 0 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
