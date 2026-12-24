import { Search } from 'lucide-react';
import { CATEGORIES } from '../utils/format';

export default function TransactionFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
  category,
  onCategoryChange,
}) {
  return (
    <div className="filters-bar">
      <div className="search-wrap">
        <Search size={15} className="search-icon" aria-hidden="true" />
        <input
          type="search"
          className="input input-search"
          placeholder="Search title or notes..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search transactions"
        />
      </div>

      <div className="filter-controls">
        <div className="segmented" role="group" aria-label="Filter by type">
          {[
            { value: 'all', label: 'All' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expense' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`seg-btn ${type === opt.value ? 'active' : ''}`}
              onClick={() => onTypeChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          className="select select-compact"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
