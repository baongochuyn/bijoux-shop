import { Link, useNavigate } from 'react-router-dom';
import SmartImage from '../components/SmartImage.jsx';
import { useCart, selectSubtotal, selectCount } from '../stores/cartStore.js';
import { useAuth } from '../stores/authStore.js';
import { useUI } from '../stores/uiStore.js';
import { formatPrice } from '../utils/format.js';

export default function Cart() {
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const subtotal = useCart(selectSubtotal);
  const count = useCart(selectCount);
  const { setQty, remove } = useCart.getState();
  const user = useAuth((s) => s.user);
  const openAuth = useUI.getState().openAuth;

  const goCheckout = () => {
    if (!user) openAuth('login', '/commande');
    else navigate('/commande');
  };

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="empty">
          <div className="em-icon">🛍</div>
          <h2>Votre panier est vide</h2>
          <p>Découvrez nos créations et laissez-vous séduire.</p>
          <button className="btn btn-primary" onClick={() => navigate('/boutique')}>Explorer la boutique</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page section">
      <div className="container">
        <div className="section-head" style={{ textAlign: 'left', marginBottom: 32 }}>
          <div className="eyebrow">Votre sélection</div>
          <h2 className="section-title">Panier ({count})</h2>
        </div>

        <div className="cart-layout">
          <div>
            {items.map((it) => (
              <div className="cart-item" key={it.id}>
                <Link to={`/produit/${it.id}`}>
                  <SmartImage src={it.image} alt={it.name} category={it.category} label={it.name} />
                </Link>
                <div>
                  <div className="ci-cat">{it.category}</div>
                  <Link to={`/produit/${it.id}`} className="ci-name">{it.name}</Link>
                  <div className="ci-controls">
                    <div className="qty">
                      <button onClick={() => setQty(it.id, it.qty - 1)} aria-label="Diminuer">−</button>
                      <input value={it.qty} onChange={(e) => setQty(it.id, e.target.value.replace(/\D/g, ''))} inputMode="numeric" aria-label="Quantité" />
                      <button onClick={() => setQty(it.id, it.qty + 1)} aria-label="Augmenter">+</button>
                    </div>
                    <button className="link-danger" onClick={() => remove(it.id)}>Retirer</button>
                  </div>
                </div>
                <div className="price">{formatPrice(it.price * it.qty)}</div>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h3>Récapitulatif</h3>
            <div className="sum-row"><span>Sous-total</span><span>{formatPrice(subtotal)}</span></div>
            <div className="sum-row"><span>Livraison</span><span style={{ color: 'var(--success)' }}>Offerte</span></div>
            <div className="sum-row"><span>TVA incluse (20%)</span><span>{formatPrice(subtotal - subtotal / 1.2)}</span></div>
            <div className="sum-total"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
            <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={goCheckout}>
              Passer la commande
            </button>
            <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={() => navigate('/boutique')}>
              Continuer mes achats
            </button>
            {!user && (
              <p style={{ fontSize: 12.5, color: 'var(--muted)', textAlign: 'center', marginTop: 14 }}>
                Connexion requise pour finaliser la commande.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
