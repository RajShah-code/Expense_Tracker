import React, { useState, useContext } from 'react';
import { FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/currencyFormatter';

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

/**
 * TransactionCard - Single row transaction record with inline delete confirm.
 */
export default function TransactionCard({ transaction }) {
  const { deleteTransaction } = useContext(ExpenseContext);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { id, title, amount, type, category, date } = transaction;

  const badgeClass = CATEGORY_BADGE[category.toLowerCase()] || 'badge-slate';
  const isIncome = type === 'income';

  const formattedDate = React.useMemo(() => {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }, [date]);

  return (
    <div
      className="group flex items-center justify-between p-3.5 rounded-xl transition-all"
      style={{
        background: 'var(--surface-sunken)',
        border: '1px solid var(--surface-divider)',
      }}
    >
      {/* Title + meta */}
      <div className="min-w-0 flex-1 pr-3">
        <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }} title={title}>
          {title}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-1.5">
          <span className={`badge ${badgeClass}`} style={{ fontSize: '9px' }}>{category}</span>
          <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>{formattedDate}</span>
        </div>
      </div>

      {/* Amount + Delete */}
      <div className="flex items-center gap-3 shrink-0">
        <span
          className="text-sm font-extrabold"
          style={{ color: isIncome ? 'var(--color-income)' : 'var(--color-expense)' }}
        >
          {isIncome ? '+' : '-'} {formatCurrency(amount)}
        </span>

        {confirmDelete ? (
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-lg"
            style={{ background: 'rgba(244,63,94,0.10)', border: '1px solid rgba(244,63,94,0.25)' }}
          >
            <span className="text-[10px] font-bold hidden sm:inline" style={{ color: '#f43f5e' }}>Delete?</span>
            <button
              onClick={() => { deleteTransaction(id); setConfirmDelete(false); }}
              className="p-0.5 rounded text-white cursor-pointer"
              style={{ background: '#f43f5e' }}
              aria-label="Confirm delete"
            >
              <FiCheck className="w-3 h-3" />
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="btn-ghost p-0.5 rounded"
              aria-label="Cancel"
            >
              <FiX className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="btn-ghost p-1.5 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
            aria-label="Delete transaction"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
