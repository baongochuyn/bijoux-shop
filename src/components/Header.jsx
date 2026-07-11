import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../stores/authStore.js';
import { useCart, selectCount } from '../stores/cartStore.js';
import { useUI } from '../stores/uiStore.js';

export default function Header() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const logout = useAuth.getState().logout;
  const count = useCart(selectCount);
  const openAuth = useUI.getState().openAuth;

  return (
    <header className="header">
      <div className="header-top">Livraison offerte & écrin signé pour toute commande</div>
      <div className="header-main">
        <NavLink to="/" className="brand" aria-label="Accueil Maison Lumière">
          <span className="brand-name">MAISON LUMIÈRE</span>
          <span className="brand-sub">Haute Joaillerie · Paris</span>
        </NavLink>

        <nav className="nav">
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/boutique">Boutique</NavLink>
          <NavLink to="/boutique?cat=Bagues">Bagues</NavLink>
          <NavLink to="/boutique?cat=Colliers">Colliers</NavLink>
          <NavLink to="/boutique?cat=Montres">Montres</NavLink>
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <button
                className="icon-btn"
                onClick={() => navigate(user.role === 'admin' ? '/admin' : '/profil')}
                title={user.role === 'admin' ? 'Console d’administration' : 'Mon profil'}
              >
                <span aria-hidden="true">👤</span>
                <span className="hide-sm">{user.firstName}</span>
              </button>
              <button
                className="icon-btn"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Se déconnecter"
              >
                ⏻
              </button>
            </>
          ) : (
            <button className="icon-btn" onClick={() => openAuth('login')}>
              <span aria-hidden="true">👤</span>
              <span className="hide-sm">Connexion</span>
            </button>
          )}

          <button className="icon-btn" onClick={() => navigate('/panier')} title="Mon panier">
            <span aria-hidden="true">🛍</span>
            <span className="hide-sm">Panier</span>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
