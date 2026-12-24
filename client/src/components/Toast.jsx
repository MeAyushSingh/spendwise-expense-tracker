import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast ${toast.type === 'error' ? 'error' : ''}`}>
        {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
