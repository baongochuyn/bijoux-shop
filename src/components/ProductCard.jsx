import { useNavigate } from 'react-router-dom';
import SmartImage from './SmartImage.jsx';
import Stars from './Stars.jsx';
import { useCart } from '../stores/cartStore.js';
import { toast } from '../stores/toastStore.js';
import { formatPrice } from '../utils/format.js';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const add = useCart.getState().add;

  const go = () => navigate(`/produit/${product.id}`);

  return (
    <article className="card">
      <div className="card-media" onClick={go} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && go()} style={{ cursor: 'pointer' }}>
        {product.adminAdded && <span className="card-tag admin">Nouveauté</span>}
        <SmartImage src={product.image} alt={product.name} category={product.category} label={product.name} />
      </div>
      <div className="card-body">
        <span className="card-cat">{product.category}</span>
        <h3 className="card-name" onClick={go} style={{ cursor: 'pointer' }}>{product.name}</h3>
        <div className="card-material">{product.material}</div>
        {product.rating != null && (
          <div style={{ marginBottom: 12 }}>
            <Stars rating={product.rating} reviews={product.reviews} />
          </div>
        )}
        <div className="card-foot">
          <span className="price">{formatPrice(product.price)}</span>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              add(product);
              toast(`${product.name} ajouté au panier`);
            }}
          >
            Ajouter
          </button>
        </div>
      </div>
    </article>
  );
}
