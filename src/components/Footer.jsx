import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-name" style={{ fontSize: 24 }}>MAISON LUMIÈRE</div>
            <p style={{ marginTop: 12, maxWidth: 320 }}>
              Joaillier parisien depuis 1912. Chaque pièce est façonnée à la main
              dans nos ateliers de la place Vendôme.
            </p>
          </div>
          <div>
            <h4>Boutique</h4>
            <ul>
              <li><Link to="/boutique?cat=Bagues">Bagues</Link></li>
              <li><Link to="/boutique?cat=Colliers">Colliers</Link></li>
              <li><Link to="/boutique?cat=Bracelets">Bracelets</Link></li>
              <li><Link to="/boutique?cat=Montres">Montres</Link></li>
            </ul>
          </div>
          <div>
            <h4>Maison</h4>
            <ul>
              <li><a href="#!">Notre histoire</a></li>
              <li><a href="#!">Savoir-faire</a></li>
              <li><a href="#!">Boutiques</a></li>
              <li><a href="#!">Carrières</a></li>
            </ul>
          </div>
          <div>
            <h4>Service client</h4>
            <ul>
              <li><a href="#!">Livraison & retours</a></li>
              <li><a href="#!">Entretien</a></li>
              <li><a href="#!">Garantie</a></li>
              <li><a href="#!">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} Maison Lumière — Site fictif de démonstration.
          Toutes les données et images sont fictives.
        </div>
      </div>
    </footer>
  );
}
