import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../stores/authStore.js';
import { ADMIN_MENU, titleForPath } from './adminMenu.js';
import { Icon } from './icons.jsx';

/** Which top-level groups contain the current path (so they open by default). */
function groupsMatching(pathname) {
  const open = {};
  ADMIN_MENU.forEach((item) => {
    if (item.children?.some((c) => pathname === c.to || pathname.startsWith(c.to + '/'))) {
      open[item.label] = true;
    }
  });
  return open;
}

export default function AdminLayout() {
  const user = useAuth((s) => s.user);
  const logout = useAuth.getState().logout;
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [openGroups, setOpenGroups] = useState(() => groupsMatching(pathname));
  const [mobileOpen, setMobileOpen] = useState(false);

  // keep the relevant group expanded as the route changes; close mobile drawer
  useEffect(() => {
    setOpenGroups((g) => ({ ...g, ...groupsMatching(pathname) }));
    setMobileOpen(false);
  }, [pathname]);

  // Route guard — only administrators reach the console.
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== 'admin') return <Navigate to="/profil" replace />;

  const toggleGroup = (label) => setOpenGroups((g) => ({ ...g, [label]: !g[label] }));

  return (
    <div className={`admin-console ${mobileOpen ? 'is-open' : ''}`}>
      <aside className="admin-side">
        <div className="admin-brand">
          <span className="brand-name">MAISON LUMIÈRE</span>
          <span className="brand-sub">Back-office</span>
        </div>

        <nav className="admin-menu">
          {ADMIN_MENU.map((item) =>
            item.children ? (
              <div className="admin-group" key={item.label}>
                <button
                  type="button"
                  className="admin-group-head"
                  aria-expanded={!!openGroups[item.label]}
                  onClick={() => toggleGroup(item.label)}
                >
                  <span className="admin-ico"><Icon name={item.icon} /></span>
                  <span className="admin-label">{item.label}</span>
                  <span className={`admin-caret ${openGroups[item.label] ? 'open' : ''}`}>
                    <Icon name="chevron" size={14} />
                  </span>
                </button>
                {openGroups[item.label] && (
                  <div className="admin-sub">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        end={child.to === '/admin/commandes'}
                        className={({ isActive }) => `admin-sub-link ${isActive ? 'active' : ''}`}
                      >
                        {child.label}
                        {!child.ready && <span className="soon-dot" title="Bientôt disponible" />}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`}
              >
                <span className="admin-ico"><Icon name={item.icon} /></span>
                <span className="admin-label">{item.label}</span>
                {!item.ready && <span className="soon-dot" title="Bientôt disponible" />}
              </NavLink>
            ),
          )}
        </nav>

        <div className="admin-side-foot">
          <button className="admin-side-btn" onClick={() => navigate('/')}>
            <Icon name="back" size={15} /> Voir la boutique
          </button>
          <button className="admin-side-btn" onClick={() => { logout(); navigate('/'); }}>
            <Icon name="logout" size={15} /> Se déconnecter
          </button>
        </div>
      </aside>

      {mobileOpen && <div className="admin-scrim" onClick={() => setMobileOpen(false)} />}

      <div className="admin-main">
        <header className="admin-top">
          <button className="admin-burger" onClick={() => setMobileOpen((o) => !o)} aria-label="Menu"><Icon name="menu" size={22} /></button>
          <div className="admin-top-title">
            <div className="eyebrow">Espace d’administration</div>
            <h1>{titleForPath(pathname)}</h1>
          </div>
          <div className="admin-top-user">
            <span className="badge admin">Administrateur</span>
            <span className="admin-who">{user.firstName} {user.lastName}</span>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
