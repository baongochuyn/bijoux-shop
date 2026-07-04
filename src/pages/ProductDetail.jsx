import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SmartImage from '../components/SmartImage.jsx';
import Stars from '../components/Stars.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useProducts } from '../stores/productStore.js';
import { useCart } from '../stores/cartStore.js';
import { toast } from '../stores/toastStore.js';
import { formatPrice } from '../utils/format.js';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const products = useProducts((s) => s.products);
  const status = useProducts((s) => s.status);
  const { add } = useCart.getState();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.id === id);

  if (status === 'loading' && !product) {
    return (
      <div className="page section container">
        <div className="pd">
          <div className="skeleton" style={{ aspectRatio: '1 / 1' }} />
          <div>
            <div className="skeleton" style={{ height: 20, width: '30%', marginBottom: 16 }} />
            <div className="skeleton" style={{ height: 44, width: '70%', marginBottom: 16 }} />
            <div className="skeleton" style={{ height: 100, width: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page">
        <div className="empty">
          <div className="em-icon">🔍</div>
          <h2>Produit introuvable</h2>
          <p>Cette création n’existe pas ou n’est plus disponible.</p>
          <button className="btn btn-primary" onClick={() => navigate('/boutique')}>Retour à la boutique</button>
        </div>
      </div>
    );
  }

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const lowStock = product.stock > 0 && product.stock <= 5;

  const addToCart = () => {
    add(product, qty);
    toast(`${product.name} × ${qty} ajouté au panier`);
  };

  const buyNow = () => {
    add(product, qty);
    navigate('/panier');
  };

  return (
    <div className="page section">
      <div className="container">
        <div className="crumb">
          <Link to="/">Accueil</Link> / <Link to="/boutique">Boutique</Link> /{' '}
          <Link to={`/boutique?cat=${encodeURIComponent(product.category)}`}>{product.category}</Link> /{' '}
          <span>{product.name}</span>
        </div>

        <div className="pd">
          <div className="pd-media">
            <SmartImage src={product.image} alt={product.name} category={product.category} label={product.name} />
          </div>

          <div className="pd-info">
            <span className="card-cat">{product.category}</span>
            <h1>{product.name}</h1>
            {product.rating != null && <Stars rating={product.rating} reviews={product.reviews} />}
            <div className="pd-price">{formatPrice(product.price)}</div>
            <p className="pd-desc">{product.description}</p>

            <div className="pd-specs">
              <div className="row"><span>Matière</span><span>{product.material}</span></div>
              {product.stone && <div className="row"><span>Pierre</span><span>{product.stone}</span></div>}
              <div className="row"><span>Référence</span><span>{product.id.toUpperCase()}</span></div>
            </div>

            <div className="pd-actions">
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer">−</button>
                <input
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.min(99, Number(e.target.value.replace(/\D/g, '')) || 1)))}
                  inputMode="numeric"
                  aria-label="Quantité"
                />
                <button onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Augmenter">+</button>
              </div>
              <button className="btn btn-primary" onClick={addToCart} disabled={product.stock === 0}>
                Ajouter au panier
              </button>
              <button className="btn btn-gold" onClick={buyNow} disabled={product.stock === 0}>
                Acheter
              </button>
            </div>

            {product.stock === 0 ? (
              <div className="stock-line low">● Rupture de stock</div>
            ) : lowStock ? (
              <div className="stock-line low">● Plus que {product.stock} en stock — dépêchez-vous</div>
            ) : (
              <div className="stock-line">● En stock — expédié sous 48h</div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: 72 }}>
            <div className="section-head">
              <div className="eyebrow">À découvrir aussi</div>
              <h2 className="section-title">Dans le même univers</h2>
            </div>
            <div className="grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
