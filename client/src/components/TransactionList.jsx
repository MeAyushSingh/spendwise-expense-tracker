import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { CATEGORY_COLORS, formatDisplayDate, formatINR } from '../utils/format';

export default function TransactionList({
  transactions,
  loading,
  hasActiveFilters,
  onEdit,
  onDelete,
  onAddClick,
  onClearFilters,
}) {
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '12px 0' }}>
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="skeleton-line" style={{ height: 42, width: '100%' }} />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <BookOpen size={28} style={{ color: 'var(--ink-muted)' }} />
        <h3>{hasActiveFilters ? 'No matching entries' : 'Your ledger is empty'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search or filter selections.'
            : 'Record your first income or expense for this month to get started.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={15} />
            Add First Entry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="ledger-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th className="align-right">Amount (₹)</th>
            <th className="align-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const dotColor = CATEGORY_COLORS[tx.category] || '#7C7A74';
            return (
              <tr key={tx._id} className="ledger-row">
                <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-secondary)' }} className="tabular">
                  {formatDisplayDate(tx.date)}
                </td>
                <td>
                  <div className="tx-title">{tx.title}</div>
                  {tx.notes ? <div className="tx-notes">{tx.notes}</div> : null}
                </td>
                <td>
                  <span className="category-pill">
                    <span className="category-dot" style={{ backgroundColor: dotColor }} />
                    {tx.category}
                  </span>
                </td>
                <td className={`align-right tabular ${isIncome ? 'amount-income' : 'amount-expense'}`}>
                  {isIncome ? '+' : '−'}
                  {formatINR(tx.amount)}
                </td>
                <td className="align-right">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onEdit(tx)}
                      aria-label={`Edit ${tx.title}`}
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-ghost-danger"
                      onClick={() => onDelete(tx)}
                      aria-label={`Delete ${tx.title}`}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
