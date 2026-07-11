import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SmartImage from '../components/SmartImage.jsx';
import { useCart, selectSubtotal } from '../stores/cartStore.js';
import { useAuth } from '../stores/authStore.js';
import { useUI } from '../stores/uiStore.js';
import { api } from '../api/fakeApi.js';
import { formatPrice } from '../utils/format.js';
import {
  validateName,
  validateRequired,
  validatePostal,
  validatePhone,
} from '../utils/validation.js';

export default function Checkout() {
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const subtotal = useCart(selectSubtotal);
  const { clear } = useCart.getState();
  const user = useAuth((s) => s.user);
  const openAuth = useUI.getState().openAuth;

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    address: '',
    postal: '',
    city: '',
    phone: '',
    card: '',
    expiry: '',
    cvc: '',
  });
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState(null);

  // gate: must be logged in
  useEffect(() => {
    if (!user) {
      openAuth('login', '/commande');
      navigate('/panier', { replace: true });
    }
  }, [user, openAuth, navigate]);

  // prefill from account
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        firstName: f.firstName || user.firstName || '',
        lastName: f.lastName || user.lastName || '',
        phone: f.phone || user.phone || '',
      }));
    }
  }, [user]);

  const validators = useMemo(
    () => ({
      firstName: (v) => validateName(v, 'Le prénom'),
      lastName: (v) => validateName(v, 'Le nom'),
      address: (v) => validateRequired(v, "L'adresse"),
      postal: validatePostal,
      city: (v) => validateRequired(v, 'La ville'),
      phone: validatePhone,
      card: (v) => (/^\d{16}$/.test(v.replace(/\s/g, '')) ? null : 'Numéro de carte invalide (16 chiffres).'),
      expiry: (v) => (isValidExpiry(v) ? null : "Date d'expiration invalide (MM/AA)."),
      cvc: (v) => (/^\d{3}$/.test(v) ? null : 'Cryptogramme invalide (3 chiffres).'),
    }),
    [],
  );

  const set = (name, v) => {
    setForm((f) => ({ ...f, [name]: v }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: validators[name](v) }));
  };
  const blur = (name) => setErrors((e) => ({ ...e, [name]: validators[name](form[name]) }));

  async function submit(e) {
    e.preventDefault();
    const next = {};
    Object.keys(validators).forEach((k) => {
      next[k] = validators[k](form[k]);
    });
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      // scroll to first error
      const firstBad = Object.keys(next).find((k) => next[k]);
      document.getElementById(`co-${firstBad}`)?.focus();
      return;
    }
    setPlacing(true);
    const res = await api.placeOrder({
      items,
      total: subtotal,
      shipping: { ...form, email: user.email },
    });
    setPlacing(false);
    if (res.ok) {
      clear();
      setOrder(res.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setErrors((prev) => ({ ...prev, _global: res.error }));
    }
  }

  if (order) {
    return (
      <div className="page section">
        <div className="container">
          <div className="confirm">
            <div className="check" aria-hidden="true">✓</div>
            <h1>Merci pour votre commande</h1>
            <p>Un e-mail de confirmation a été envoyé à <b>{user.email}</b>.</p>
            <p>Votre écrin signé Maison Lumière est en préparation.</p>
            <div className="order-ref">Commande n° {order.orderId}</div>
            <p style={{ fontSize: 20, fontFamily: 'var(--serif)', color: 'var(--ink)' }}>
              Total réglé : {formatPrice(order.total)}
            </p>
            <div style={{ marginTop: 28, display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => navigate('/boutique')}>Continuer mes achats</button>
              <button className="btn btn-outline" onClick={() => navigate('/profil')}>Mon compte</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || items.length === 0) {
    return (
      <div className="page">
        <div className="empty">
          <div className="em-icon">🛍</div>
          <h2>Rien à commander</h2>
          <p>Votre panier est vide.</p>
          <button className="btn btn-primary" onClick={() => navigate('/boutique')}>Explorer la boutique</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page section">
      <div className="container">
        <div className="section-head" style={{ textAlign: 'left', marginBottom: 32 }}>
          <div className="eyebrow">Finaliser</div>
          <h2 className="section-title">Commande</h2>
        </div>

        {errors._global && <div className="form-alert">⚠ {errors._global}</div>}

        <div className="checkout-layout">
          <form onSubmit={submit} noValidate>
            {/* shipping */}
            <div className="co-section">
              <h3><span className="co-step-num">1</span> Adresse de livraison</h3>
              <div className="field row-2">
                <Field id="co-firstName" label="Prénom" value={form.firstName} err={errors.firstName}
                  onChange={(v) => set('firstName', v)} onBlur={() => blur('firstName')} />
                <Field id="co-lastName" label="Nom" value={form.lastName} err={errors.lastName}
                  onChange={(v) => set('lastName', v)} onBlur={() => blur('lastName')} />
              </div>
              <Field id="co-address" label="Adresse" value={form.address} err={errors.address}
                onChange={(v) => set('address', v)} onBlur={() => blur('address')} placeholder="12 rue de la Paix" />
              <div className="field row-2">
                <Field id="co-postal" label="Code postal" value={form.postal} err={errors.postal}
                  onChange={(v) => set('postal', v.replace(/\D/g, '').slice(0, 5))} onBlur={() => blur('postal')} placeholder="75002" />
                <Field id="co-city" label="Ville" value={form.city} err={errors.city}
                  onChange={(v) => set('city', v)} onBlur={() => blur('city')} placeholder="Paris" />
              </div>
              <Field id="co-phone" label="Téléphone" value={form.phone} err={errors.phone}
                onChange={(v) => set('phone', v)} onBlur={() => blur('phone')} placeholder="06 12 34 56 78" />
            </div>

            {/* payment */}
            <div className="co-section">
              <h3><span className="co-step-num">2</span> Paiement</h3>
              <div className="hint" style={{ marginBottom: 12 }}>🔒 Paiement fictif — n’entrez pas de vraie carte. Ex. : 4242 4242 4242 4242.</div>
              <Field id="co-card" label="Numéro de carte" value={form.card} err={errors.card}
                onChange={(v) => set('card', formatCard(v))} onBlur={() => blur('card')} placeholder="4242 4242 4242 4242" inputMode="numeric" />
              <div className="field row-2">
                <Field id="co-expiry" label="Expiration (MM/AA)" value={form.expiry} err={errors.expiry}
                  onChange={(v) => set('expiry', formatExpiry(v))} onBlur={() => blur('expiry')} placeholder="12/28" inputMode="numeric" />
                <Field id="co-cvc" label="Cryptogramme" value={form.cvc} err={errors.cvc}
                  onChange={(v) => set('cvc', v.replace(/\D/g, '').slice(0, 3))} onBlur={() => blur('cvc')} placeholder="123" inputMode="numeric" />
              </div>
            </div>

            <button type="submit" className="btn btn-gold btn-block" disabled={placing}>
              {placing ? <span className="spinner" /> : `Payer ${formatPrice(subtotal)}`}
            </button>
          </form>

          <aside className="summary">
            <h3>Votre commande</h3>
            {items.map((it) => (
              <div className="mini-item" key={it.id}>
                <SmartImage src={it.image} alt={it.name} category={it.category} label={it.name} />
                <div style={{ flex: 1 }}>
                  <div>{it.name}</div>
                  <div className="m-qty">Qté {it.qty}</div>
                </div>
                <div>{formatPrice(it.price * it.qty)}</div>
              </div>
            ))}
            <div className="sum-row" style={{ marginTop: 12 }}><span>Sous-total</span><span>{formatPrice(subtotal)}</span></div>
            <div className="sum-row"><span>Livraison</span><span style={{ color: 'var(--success)' }}>Offerte</span></div>
            <div className="sum-total"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, value, err, onChange, onBlur, placeholder, inputMode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label} <span className="req">*</span></label>
      <input
        id={id}
        className={`input ${err ? 'error' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        inputMode={inputMode}
      />
      {err && <div className="err">⚠ {err}</div>}
    </div>
  );
}

function formatCard(v) {
  return v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(v) {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}
function isValidExpiry(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const exp = new Date(year, month, 0, 23, 59, 59);
  return exp >= now;
}
