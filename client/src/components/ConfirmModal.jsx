import { X } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function ConfirmModal({ transaction, onCancel, onConfirm, deleting }) {
  if (!transaction) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2 id="confirm-modal-title" className="modal-title">
            Delete Entry
          </h2>
          <button type="button" className="btn btn-ghost" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: 14.5 }}>
            Are you sure you want to delete{' '}
            <strong style={{ color: 'var(--ink)' }}>{transaction.title}</strong> (
            <span className="tabular">{formatINR(transaction.amount)}</span>)? This action cannot be
            undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
