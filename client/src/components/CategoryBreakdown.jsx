import { CATEGORY_COLORS, formatINR } from '../utils/format';

export default function CategoryBreakdown({ breakdown = [] }) {
  return (
    <article className="card animate-in delay-3">
      <div className="card-header">
        <h2 className="card-title">Expense Breakdown</h2>
        <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>By category</span>
      </div>

      {breakdown.length === 0 ? (
        <div style={{ padding: '18px 0', color: 'var(--ink-muted)', fontSize: 13.5 }}>
          No expenses logged for this month yet. Add an expense to see category insights.
        </div>
      ) : (
        <div className="category-list">
          {breakdown.slice(0, 6).map((item) => {
            const color = CATEGORY_COLORS[item.category] || '#7C7A74';
            return (
              <div className="category-row" key={item.category}>
                <div className="category-meta">
                  <span className="category-name-wrap">
                    <span className="category-dot" style={{ backgroundColor: color }} />
                    {item.category}
                  </span>
                  <span className="category-amount tabular">
                    <strong style={{ color: 'var(--ink)' }}>{formatINR(item.total)}</strong> ·{' '}
                    {item.percentage}%
                  </span>
                </div>
                <div className="mini-track">
                  <div
                    className="mini-fill"
                    style={{
                      width: `${Math.min(item.percentage, 100)}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
}
