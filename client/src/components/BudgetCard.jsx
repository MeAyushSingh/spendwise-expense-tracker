import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Pencil } from 'lucide-react';
import { formatINR } from '../utils/format';

const STATUS_LABELS = {
  unset: 'Not Set',
  safe: 'On Track',
  warning: 'Near Limit',
  exceeded: 'Exceeded',
};

export default function BudgetCard({ budget, onSaveBudget, saving }) {
  const [editing, setEditing] = useState(false);
  const [limitInput, setLimitInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLimitInput(budget?.limit ? String(budget.limit) : '');
    setError('');
    setEditing(false);
  }, [budget?.month, budget?.limit]);

  const status = budget?.alertStatus || 'unset';
  const percent = Math.min(budget?.percentUsed || 0, 100);
  const rawPercent = budget?.percentUsed || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(limitInput);
    if (!limitInput || Number.isNaN(numeric) || numeric < 1) {
      setError('Please enter a valid budget of at least ₹1.');
      return;
    }
    setError('');
    const ok = await onSaveBudget(numeric);
    if (ok) {
      setEditing(false);
    }
  };

  return (
    <article className="card animate-in delay-2">
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 className="card-title">Monthly Budget</h2>
          <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setEditing((prev) => !prev);
            setError('');
          }}
        >
          <Pencil size={13} />
          {budget?.limit ? 'Edit' : 'Set Budget'}
        </button>
      </div>

      {budget?.limit ? (
        <>
          <div className="budget-numbers">
            <div>
              <span className="budget-spent tabular">{formatINR(budget.totalSpent)}</span>
              <span className="budget-limit-text"> spent</span>
            </div>
            <div className="budget-limit-text tabular">of {formatINR(budget.limit)} limit</div>
          </div>

          <div className="progress-track" role="progressbar" aria-valuenow={rawPercent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`progress-fill ${status === 'warning' ? 'warning' : ''} ${
                status === 'exceeded' ? 'exceeded' : ''
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="budget-footer tabular">
            <span>{rawPercent}% used</span>
            <span>
              {budget.remaining >= 0
                ? `${formatINR(budget.remaining)} remaining`
                : `${formatINR(Math.abs(budget.remaining))} over budget`}
            </span>
          </div>

          {status === 'warning' && (
            <div className="budget-alert warning">
              <AlertTriangle size={15} />
              <span>You have used {rawPercent}% of your monthly spending budget.</span>
            </div>
          )}

          {status === 'exceeded' && (
            <div className="budget-alert exceeded">
              <AlertTriangle size={15} />
              <span>
                Budget exceeded by <strong>{formatINR(Math.abs(budget.remaining))}</strong> this month.
              </span>
            </div>
          )}

          {status === 'safe' && (
            <div className="budget-footer" style={{ color: 'var(--accent)', marginTop: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={14} /> Spending is comfortably within your limit.
              </span>
            </div>
          )}
        </>
      ) : (
        <div style={{ color: 'var(--ink-secondary)', fontSize: 14, padding: '8px 0 4px' }}>
          <p style={{ margin: '0 0 6px' }}>
            Total spent this month:{' '}
            <strong className="tabular" style={{ color: 'var(--ink)' }}>
              {formatINR(budget?.totalSpent || 0)}
            </strong>
          </p>
          <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 13 }}>
            Set a monthly spending target to receive automatic warning alerts at 80% and 100%.
          </p>
        </div>
      )}

      {editing && (
        <form className="budget-edit-form" onSubmit={handleSubmit}>
          <input
            type="number"
            min="1"
            step="1"
            className="input tabular"
            placeholder="e.g. 25000"
            value={limitInput}
            onChange={(e) => setLimitInput(e.target.value)}
            aria-label="Monthly budget limit in INR"
            autoFocus
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setEditing(false);
              setError('');
            }}
          >
            Cancel
          </button>
        </form>
      )}
      {error && <div className="field-error" style={{ marginTop: 6 }}>{error}</div>}
    </article>
  );
}
