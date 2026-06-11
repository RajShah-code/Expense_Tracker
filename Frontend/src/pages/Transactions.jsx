import { useContext, useState, useMemo } from 'react';
import {
  FiPlus,
  FiSearch,
  FiTag,
  FiCreditCard,
  FiTrash2,
  FiCheck,
  FiX,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiRefreshCw,
  FiChevronDown,
} from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import { DATE_FILTER_RANGES, filterTransactionsByDate } from '../utils/dateFilters';
import TransactionDrawer from '../components/Transactions/TransactionDrawer';
import EmptyState from '../components/Shared/EmptyState';
import SectionHeader from '../components/Shared/SectionHeader';

const ALL_CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Bonus', 'Rental Income',
  'Food', 'Transport', 'Rent', 'Entertainment', 'Shopping',
  'Utilities', 'Health', 'Education', 'Savings',
];

const CATEGORY_BADGE = {
  food:           'badge-orange',
  transport:      'badge-blue',
  rent:           'badge-rose',
  entertainment:  'badge-purple',
  shopping:       'badge-amber',
  utilities:      'badge-teal',
  health:         'badge-emerald',
  education:      'badge-indigo',
  savings:        'badge-cyan',
  salary:         'badge-emerald',
  freelance:      'badge-cyan',
  investment:     'badge-violet',
  bonus:          'badge-amber',
  'rental income':'badge-teal',
};

const getBadgeClass = (cat) =>
  CATEGORY_BADGE[cat.toLowerCase()] || 'badge-slate';

const selectCls = 'field-select py-[9px]';

/**
 * Transactions - Primary data entry ledger page.
 * FIX 3: Reads ?search= URL param on mount to pre-fill search from global topbar.
 */
export default function Transactions() {
  const { transactions, accounts, deleteTransaction, dataLoading } = useContext(ExpenseContext);
  const [searchParams] = useSearchParams();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // FIX 3: Initialize from URL param if present
  const urlSearch = searchParams.get('search') || '';
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  const [localFilters, setLocalFilters] = useState({
    search: urlSearch,
    type: 'all',
    category: 'all',
    accountId: 'all',
    dateRange: DATE_FILTER_RANGES.ALL_TIME,
  });
  const [localSort, setLocalSort] = useState({ field: 'date', order: 'desc' });

  // Sync with URL param changes (when user types in topbar) during render
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setLocalFilters((prev) => ({ ...prev, search: urlSearch }));
  }

  const handleFilterChange = (name, value) =>
    setLocalFilters((prev) => ({ ...prev, [name]: value }));

  const handleSortChange = (e) => {
    const [field, order] = e.target.value.split('-');
    setLocalSort({ field, order });
  };

  const handleClearFilters = () =>
    setLocalFilters({ search: '', type: 'all', category: 'all', accountId: 'all', dateRange: DATE_FILTER_RANGES.ALL_TIME });

  const filteredData = useMemo(() => {
    let result = [...transactions];
    if (localFilters.search.trim()) {
      // FIX 3: Extended search — matches title, notes, category, amount, date
      const q = localFilters.search.toLowerCase();
      result = result.filter((t) =>
        t.title?.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q)) ||
        t.category?.toLowerCase().includes(q) ||
        t.amount?.toString().includes(q) ||
        t.date?.toLowerCase().includes(q)
      );
    }
    if (localFilters.type !== 'all') result = result.filter((t) => t.type === localFilters.type);
    if (localFilters.category !== 'all') result = result.filter((t) => t.category.toLowerCase() === localFilters.category.toLowerCase());
    if (localFilters.accountId !== 'all') result = result.filter((t) => t.accountId === localFilters.accountId || t.fromAccountId === localFilters.accountId || t.toAccountId === localFilters.accountId);
    result = filterTransactionsByDate(result, localFilters.dateRange);
    result.sort((a, b) => {
      let valA = localSort.field === 'date' ? new Date(a[localSort.field]).getTime() : Number(a[localSort.field]);
      let valB = localSort.field === 'date' ? new Date(b[localSort.field]).getTime() : Number(b[localSort.field]);
      return localSort.order === 'asc' ? valA - valB : valB - valA;
    });
    return result;
  }, [transactions, localFilters, localSort]);

  if (dataLoading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: 16,
          fontFamily: 'var(--font-sans)',
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: '3px solid var(--surface-border)',
            borderTopColor: '#6c7aff',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>
          Loading ledger data…
        </span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">

      {/* Page Header */}
      <SectionHeader
        title="Ledger Transactions"
        description="Manage all financial activity, transfers, and savings goal allocations."
        badge={filteredData.length}
      >
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="btn btn-primary gap-2"
        >
          <FiPlus className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>
      </SectionHeader>

      {/* Filter Panel */}
      <div className="glass-panel p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">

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
              placeholder="Search payee or notes..."
              value={localFilters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="field-input"
              style={{ paddingLeft: '38px', paddingRight: localFilters.search ? '36px' : '14px', height: '38px' }}
            />
            {localFilters.search && (
              <button
                onClick={() => handleFilterChange('search', '')}
                className="btn-ghost"
                style={{ position: 'absolute', right: '10px', padding: '2px', borderRadius: '9999px' }}
                aria-label="Clear"
              >
                <FiX style={{ width: '14px', height: '14px' }} />
              </button>
            )}
          </div>

          {/* Type */}
          <div className="relative">
            <select value={localFilters.type} onChange={(e) => handleFilterChange('type', e.target.value)} className={`${selectCls} pl-3 pr-8`}>
              <option value="all">All Types</option>
              <option value="income">Credits (Income)</option>
              <option value="expense">Debits (Expenses)</option>
              <option value="transfer">Transfers</option>
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>

          {/* Account */}
          <div className="relative">
            <FiCreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            <select value={localFilters.accountId} onChange={(e) => handleFilterChange('accountId', e.target.value)} className={`${selectCls} pl-10 pr-8`}>
              <option value="all">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>

          {/* Category */}
          <div className="relative">
            <FiTag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            <select value={localFilters.category} onChange={(e) => handleFilterChange('category', e.target.value)} className={`${selectCls} pl-10 pr-8`}>
              <option value="all">All Categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat.toLowerCase()}>{cat}</option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>

          {/* Date */}
          <div className="relative">
            <select value={localFilters.dateRange} onChange={(e) => handleFilterChange('dateRange', e.target.value)} className={`${selectCls} pl-3 pr-8`}>
              <option value={DATE_FILTER_RANGES.ALL_TIME}>All Time</option>
              <option value={DATE_FILTER_RANGES.TODAY}>Today</option>
              <option value={DATE_FILTER_RANGES.THIS_WEEK}>This Week</option>
              <option value={DATE_FILTER_RANGES.THIS_MONTH}>This Month</option>
              <option value={DATE_FILTER_RANGES.LAST_MONTH}>Last Month</option>
              <option value={DATE_FILTER_RANGES.THIS_YEAR}>This Year</option>
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>

        </div>

        {/* Sort + Reset */}
        <div className="flex items-center justify-between pt-2.5" style={{ borderTop: '1px solid var(--surface-divider)' }}>
          <div className="flex items-center gap-2.5">
            <span className="section-label">Sort by</span>
            <div className="relative">
              <select value={`${localSort.field}-${localSort.order}`} onChange={handleSortChange} className="field-select py-1.5 pl-3 pr-7 text-xs" style={{ minWidth: '140px' }}>
                <option value="date-desc">Newest Date</option>
                <option value="date-asc">Oldest Date</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </select>
              <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            </div>
          </div>
          <button onClick={handleClearFilters} className="text-xs font-semibold transition-colors" style={{ color: 'var(--text-muted)' }}>
            Reset Filters
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel overflow-hidden">
        {filteredData.length === 0 ? (
          <EmptyState
            title="No transactions matched"
            message="Adjust filters or add new transactions to expand the ledger."
            icon={FiRefreshCw}
            action={
              <button onClick={handleClearFilters} className="btn btn-secondary text-xs">
                Clear Filters
              </button>
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="pl-5 w-12">Type</th>
                    <th>Title / Payee</th>
                    <th>Category</th>
                    <th>Account</th>
                    <th>Date</th>
                    <th className="text-right">Amount</th>
                    <th className="pr-5 text-right w-16">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((tx) => {
                    const isIncome = tx.type === 'income';
                    const isTransfer = tx.type === 'transfer';
                    const account = accounts.find((a) => a.id === tx.accountId);
                    const isDeleting = confirmDeleteId === tx.id;

                    return (
                      <tr key={tx.id} className="group">
                        <td className="pl-5 w-12">
                          {isIncome ? (
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
                              <FiArrowDownLeft className="w-3.5 h-3.5" />
                            </div>
                          ) : isTransfer ? (
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>
                              <FiRefreshCw className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(244,63,94,0.1)', color: '#f43f5e' }}>
                              <FiArrowUpRight className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </td>

                        <td className="max-w-[200px]">
                          <div className="font-semibold truncate text-[13px]" style={{ color: 'var(--text-primary)' }}>{tx.title}</div>
                          {tx.notes && (
                            <p className="text-[10px] truncate mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }} title={tx.notes}>{tx.notes}</p>
                          )}
                        </td>

                        <td>
                          <span className={`badge ${getBadgeClass(tx.category)}`}>{tx.category}</span>
                        </td>

                        <td className="font-medium" style={{ color: 'var(--text-tertiary)' }}>
                          {account ? account.name : 'Transfer'}
                        </td>

                        <td className="font-medium" style={{ color: 'var(--text-muted)' }}>{tx.date}</td>

                        <td className="text-right">
                          <span className="font-bold text-sm" style={{ color: isIncome ? 'var(--color-income)' : isTransfer ? 'var(--color-transfer)' : 'var(--color-expense)' }}>
                            {isIncome ? '+' : isTransfer ? '' : '-'} {formatCurrency(tx.amount)}
                          </span>
                        </td>

                        <td className="pr-5 text-right">
                          {isDeleting ? (
                            <div className="flex justify-end items-center gap-1">
                              <button onClick={() => { deleteTransaction(tx.id); setConfirmDeleteId(null); }} className="p-1 rounded-lg text-white cursor-pointer" style={{ background: '#f43f5e' }} aria-label="Confirm delete">
                                <FiCheck className="w-3 h-3" />
                              </button>
                              <button onClick={() => setConfirmDeleteId(null)} className="btn-ghost p-1 rounded-lg" aria-label="Cancel">
                                <FiX className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(tx.id)}
                              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                              style={{ color: 'var(--text-muted)' }}
                              aria-label="Delete transaction"
                            >
                              <FiTrash2 className="w-3.5 h-3.5 hover:text-rose-500" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="block md:hidden divide-y p-4 space-y-1" style={{ borderColor: 'var(--surface-divider)' }}>
              {filteredData.map((tx) => {
                const isIncome = tx.type === 'income';
                const isTransfer = tx.type === 'transfer';
                const account = accounts.find((a) => a.id === tx.accountId);
                const isDeleting = confirmDeleteId === tx.id;

                return (
                  <div key={tx.id} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>{tx.title}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className={`badge ${getBadgeClass(tx.category)}`} style={{ fontSize: '9px' }}>{tx.category}</span>
                        <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                          {account ? account.name : 'Transfer'} • {tx.date}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-xs font-bold" style={{ color: isIncome ? 'var(--color-income)' : isTransfer ? 'var(--color-transfer)' : 'var(--color-expense)' }}>
                        {isIncome ? '+' : isTransfer ? '' : '-'} {formatCurrency(tx.amount)}
                      </span>
                      {isDeleting ? (
                        <div className="flex gap-1">
                          <button onClick={() => { deleteTransaction(tx.id); setConfirmDeleteId(null); }} className="p-1 rounded text-white" style={{ background: '#f43f5e' }} aria-label="Confirm">
                            <FiCheck className="w-2.5 h-2.5" />
                          </button>
                          <button onClick={() => setConfirmDeleteId(null)} className="btn-ghost p-1 rounded" aria-label="Cancel">
                            <FiX className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDeleteId(tx.id)} className="btn-ghost p-1 rounded" aria-label="Delete">
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Transaction Drawer */}
      <TransactionDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
}
