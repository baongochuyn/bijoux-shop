import { useToast } from '../stores/toastStore.js';

export default function Toasts() {
  const toasts = useToast((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span className="t-icon" aria-hidden="true">✦</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
