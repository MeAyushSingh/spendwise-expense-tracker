import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, toInputDate } from '../utils/format';

export default function TransactionModal({ open, initialData, defaultMonth, onClose, onSubmit, saving }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: toInputDate(),
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      setForm({
        title: initialData.title || '',
        amount: String(initialData.amount ?? ''),
        type: initialData.type || 'expense',
        category: initialData.category || 'Food',
        date: toInputDate(initialData.date),
        notes: initialData.notes || '',
      });
    } else {
      const today = toInputDate();
      const defaultDate = defaultMonth && !today.startsWith(defaultMonth) ? `${defaultMonth}-01` : today;
      setForm({
        title: '',
        amount: '',
        type: 'expense',
        category: 'Food',
        date: defaultDate,
        notes: '',
      });
    }
    setErrors({});
  }, [open, initialData, defaultMonth]);

  if (!open) return null;

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 2) {
      next.title = 'Title must be at least 2 characters.';
    } else if (form.title.trim().length > 80) {
      next.title = 'Title must be at most 80 characters.';
    }

    const amt = Number(form.amount);
    if (!form.amount || Number.isNaN(amt) || amt <= 0) {
      next.amount = 'Enter a positive amount in INR.';
    }

    if (!form.date) {
      next.date = 'Please select a date.';
    }

    if (form.notes.length > 250) {
      next.notes = 'Notes must be at most 250 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      date: form.date,
      notes: form.notes.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="tx-modal-title" className="modal-title">
            {initialData ? 'Edit Entry' : 'New Ledger Entry'}
          </h2>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-group">
              <span className="form-label">Type</span>
              <div className="type-toggle">
                <button
                  type="button"
                  className={`type-btn expense ${form.type === 'expense' ? 'active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, type: 'expense' }))}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={`type-btn income ${form.type === 'income' ? 'active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, type: 'income' }))}
                >
                  Income
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-title">
                Title
              </label>
              <input
                id="tx-title"
                type="text"
                className="input"
                placeholder="e.g. Grocery shopping, Monthly salary"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                autoFocus
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="tx-amount">
                  Amount (₹)
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="input tabular"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                />
                {errors.amount && <span className="field-error">{errors.amount}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tx-date">
                  Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className="input tabular"
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                />
                {errors.date && <span className="field-error">{errors.date}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-category">
                Category
              </label>
              <select
                id="tx-category"
                className="select"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-notes">
                Notes <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <textarea
                id="tx-notes"
                rows="2"
                className="textarea"
                placeholder="Add any brief details..."
                value={form.notes}
                onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              />
              {errors.notes && <span className="field-error">{errors.notes}</span>}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
