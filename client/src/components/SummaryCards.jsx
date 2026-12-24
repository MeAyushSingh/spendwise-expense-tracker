import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function SummaryCards({ summary, loading }) {
  const income = summary?.totalIncome ?? 0;
  const expense = summary?.totalExpense ?? 0;
  const balance = summary?.netBalance ?? 0;
  const count = summary?.transactionCount ?? 0;

  return (
    <section className="summary-grid" aria-label="Monthly summary">
      <article className="card stat-card income animate-in delay-1">
        <div className="stat-top">
          <span className="stat-label">Total Income</span>
          <span className="stat-icon" aria-hidden="true">
            <ArrowDownLeft size={16} />
          </span>
        </div>
        <div className="stat-value tabular">
          {loading ? <div className="skeleton-line" style={{ width: '60%', height: 30 }} /> : formatINR(income)}
        </div>
        <div className="stat-meta">Money received this month</div>
      </article>

      <article className="card stat-card expense animate-in delay-2">
        <div className="stat-top">
          <span className="stat-label">Total Expenses</span>
          <span className="stat-icon" aria-hidden="true">
            <ArrowUpRight size={16} />
          </span>
        </div>
        <div className="stat-value tabular">
          {loading ? <div className="skeleton-line" style={{ width: '60%', height: 30 }} /> : formatINR(expense)}
        </div>
        <div className="stat-meta">
          {count} {count === 1 ? 'entry' : 'entries'} recorded
        </div>
      </article>

      <article className="card stat-card balance animate-in delay-3">
        <div className="stat-top">
          <span className="stat-label">Net Balance</span>
          <span className="stat-icon" aria-hidden="true">
            <Wallet size={15} />
          </span>
        </div>
        <div
          className="stat-value tabular"
          style={{ color: balance < 0 ? 'var(--danger)' : 'var(--ink)' }}
        >
          {loading ? <div className="skeleton-line" style={{ width: '60%', height: 30 }} /> : formatINR(balance)}
        </div>
        <div className="stat-meta">
          {balance >= 0 ? 'Positive monthly savings' : 'Expenses exceed income'}
        </div>
      </article>
    </section>
  );
}
