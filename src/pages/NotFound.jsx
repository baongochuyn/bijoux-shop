import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div className="empty">
        <div className="em-icon">✦</div>
        <h2>Page introuvable</h2>
        <p>La page que vous cherchez s’est évaporée comme un éclat de diamant.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Retour à l’accueil</button>
      </div>
    </div>
  );
}
