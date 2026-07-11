/** Read-only star rating renderer. */
export default function Stars({ rating = 0, reviews }) {
  const full = Math.round(rating);
  return (
    <span className="rating">
      <span className="stars" aria-hidden="true">
        {'★'.repeat(full)}
        {'☆'.repeat(5 - full)}
      </span>
      {reviews != null && <span>({reviews})</span>}
    </span>
  );
}
