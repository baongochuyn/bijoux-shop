import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../stores/authStore.js';

export default function Profile() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const logout = useAuth.getState().logout;
  const [tab, setTab] = useState('info');

  // Admins have no separate customer space — the profile IS the console.
  useEffect(() => {
    if (!user) navigate('/', { replace: true });
    else if (user.role === 'admin') navigate('/admin', { replace: true });
  }, [user, navigate]);

  if (!user || user.role === 'admin') return null;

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
            <button onClick={() => { logout(); navigate('/'); }}>Se déconnecter</button>
          </nav>

          <div>
            {tab === 'info' && <InfoPanel user={user} />}
            {tab === 'orders' && <OrdersPanel navigate={navigate} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoPanel({ user }) {
  return (
    <div className="panel">
      <h2>Mes informations</h2>
      <p className="sub">Vos coordonnées enregistrées.</p>
      <div style={{ marginBottom: 22 }}>
        <span className="badge">Client</span>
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
