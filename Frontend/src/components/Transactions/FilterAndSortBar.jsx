import { useContext } from 'react';
import { FiSearch, FiCalendar, FiTag, FiChevronDown, FiX, FiFilter } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';
import { DATE_FILTER_RANGES } from '../../utils/dateFilters';

const ALL_CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Bonus', 'Rental Income',
  'Food', 'Transport', 'Rent', 'Entertainment', 'Shopping',
  'Utilities', 'Health', 'Education', 'Savings',
];

const selectClass = `w-full py-[9px] text-[13px] font-medium rounded-xl appearance-none cursor-pointer outline-none transition-all`;

/**
 * FilterAndSortBar - Premium filter bar with CSS variable theming.
 */
export default function FilterAndSortBar() {
  const { filters, setFilters, sorting, setSorting } = useContext(ExpenseContext);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSortChange = (e) => {
    const [field, order] = e.target.value.split('-');
    setSorting({ field, order });
  };

  return (
    <div
      className="glass-panel p-4 space-y-3"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

        {/* Search — FIX 4: Correct icon/placeholder alignment */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <FiSearch
            style={{
              position: 'absolute',
              left: '12px',
              width: '16px',
              height: '16px',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
              flexShrink: 0,
            }}
          />
          <input
            type="text"
            placeholder="Search payee or title..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            aria-label="Search transactions by title"
            className="field-input"
            style={{ paddingLeft: '38px', paddingRight: filters.search ? '36px' : '14px', height: '38px' }}
          />
          {filters.search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="btn-ghost"
              style={{ position: 'absolute', right: '10px', padding: '2px', borderRadius: '9999px' }}
              aria-label="Clear search"
            >
              <FiX style={{ width: '14px', height: '14px' }} />
            </button>
          )}
        </div>

        {/* Date Filter */}
        <div className="relative">
          <FiCalendar
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <select
            value={filters.dateRange}
            onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            aria-label="Filter by date range"
            className={`${selectClass} field-select pl-10 pr-8`}
          >
            <option value={DATE_FILTER_RANGES.ALL_TIME}>All Time</option>
            <option value={DATE_FILTER_RANGES.TODAY}>Today</option>
            <option value={DATE_FILTER_RANGES.THIS_WEEK}>This Week</option>
            <option value={DATE_FILTER_RANGES.THIS_MONTH}>This Month</option>
            <option value={DATE_FILTER_RANGES.LAST_MONTH}>Last Month</option>
            <option value={DATE_FILTER_RANGES.THIS_YEAR}>This Year</option>
          </select>
          <FiChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <FiTag
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            aria-label="Filter by category"
            className={`${selectClass} field-select pl-10 pr-8`}
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat.toLowerCase()}>
                {cat}
              </option>
            ))}
          </select>
          <FiChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
        </div>

        {/* Sort */}
        <div className="relative">
          <FiFilter
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <select
            value={`${sorting.field}-${sorting.order}`}
            onChange={handleSortChange}
            aria-label="Sort transactions"
            className={`${selectClass} field-select pl-10 pr-8`}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
          <FiChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
        </div>

      </div>
    </div>
  );
}
