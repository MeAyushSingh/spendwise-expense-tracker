import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { formatMonthLabel } from '../utils/format';

export default function Navbar({ month, onPrevMonth, onNextMonth, onAddClick }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ₹
          </span>
          <div>
            <h1 className="brand-name">SpendWise</h1>
            <div className="brand-sub">Personal Ledger · INR</div>
          </div>
        </div>

        <div className="nav-controls">
          <div className="month-switcher" role="group" aria-label="Select month">
            <button
              type="button"
              className="month-btn"
              onClick={onPrevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="month-label">{formatMonthLabel(month)}</span>
            <button
              type="button"
              className="month-btn"
              onClick={onNextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            Add Entry
          </button>
        </div>
      </div>
    </header>
  );
}
