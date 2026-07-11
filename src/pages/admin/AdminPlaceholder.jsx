import { useLocation } from 'react-router-dom';
import { titleForPath } from './adminMenu.js';
import { Icon } from './icons.jsx';

/**
 * Generic "coming soon" screen for the menu sections that are part of the
 * back-office shell but not yet wired to data.
 */
export default function AdminPlaceholder() {
  const { pathname } = useLocation();
  const title = titleForPath(pathname);

  return (
    <div className="panel admin-empty">
      <div className="admin-empty-ico"><Icon name="clock" size={40} strokeWidth={1.2} /></div>
      <h2>{title}</h2>
      <p className="sub">
        Ce module fait partie de la maquette du back-office mais n’est pas encore relié aux données.
        La section <b>Produits</b> est pleinement fonctionnelle — validation des champs, avertissements et
        réponses serveur simulées incluses.
      </p>
      <a className="btn btn-outline btn-sm" href="/admin/produits">Aller à la gestion des produits</a>
    </div>
  );
}
