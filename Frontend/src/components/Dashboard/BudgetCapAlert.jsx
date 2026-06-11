import { useContext, useMemo, useState } from 'react';
import { FiAlertTriangle, FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/currencyFormatter';

/**
 * BudgetCapAlert - Visualizes monthly expense limits.
 * Allows setting a monthly budget cap and alerts if limits are exceeded.
 */
export default function BudgetCapAlert() {
  const { transactions, budgetCap, updateBudgetCap } = useContext(ExpenseContext);
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(budgetCap);

  // Compute expenses for the current calendar month
  const currentMonthExpenses = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    return transactions
      .filter((t) => {
        if (t.type !== 'expense') return false;
        const tDate = new Date(t.date);
        return !isNaN(tDate.getTime()) && tDate >= startOfMonth;
      })
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [transactions]);

  const percentage = useMemo(() => {
    if (budgetCap <= 0) return 0;
    return Math.round((currentMonthExpenses / budgetCap) * 100);
  }, [currentMonthExpenses, budgetCap]);

  // Determine indicator colors based on percentage
  const progressConfig = useMemo(() => {
    if (percentage <= 70) {
      return {
        barColor: 'bg-emerald-500',
        textColor: 'text-emerald-600 dark:text-emerald-400',
        bgColor: 'bg-emerald-500/10 dark:bg-emerald-500/5',
        borderColor: 'border-emerald-200/50 dark:border-emerald-950/40',
      };
    } else if (percentage <= 90) {
      return {
        barColor: 'bg-amber-500',
        textColor: 'text-amber-600 dark:text-amber-400',
        bgColor: 'bg-amber-500/10 dark:bg-amber-500/5',
        borderColor: 'border-amber-200/50 dark:border-amber-950/40',
      };
    } else if (percentage < 100) {
      return {
        barColor: 'bg-orange-500',
        textColor: 'text-orange-600 dark:text-orange-400',
        bgColor: 'bg-orange-500/10 dark:bg-orange-500/5',
        borderColor: 'border-orange-200/50 dark:border-orange-950/40',
      };
    } else {
      return {
        barColor: 'bg-rose-600 animate-pulse',
        textColor: 'text-rose-600 dark:text-rose-400',
        bgColor: 'bg-rose-500/10 dark:bg-rose-500/5',
        borderColor: 'border-rose-200/50 dark:border-rose-950/40',
        exceeded: true,
      };
    }
  }, [percentage]);

  const handleSave = () => {
    const numericVal = Number(tempBudget);
    if (!isNaN(numericVal) && numericVal > 0) {
      updateBudgetCap(numericVal);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setTempBudget(budgetCap);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  return (
    <div
      className={`p-5 rounded-2xl border bg-white dark:bg-slate-900/60 backdrop-blur-xs transition-all duration-500 shadow-xs ${progressConfig.bgColor} ${progressConfig.borderColor}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        {/* Spent details */}
        <div>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-0.5">
            Monthly Budget Status
          </span>
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(currentMonthExpenses)}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">spent of</span>
            {isEditing ? (
              <div className="flex items-center gap-1 mt-1 sm:mt-0">
                <input
                  type="number"
                  aria-label="Set budget cap amount"
                  className="w-24 px-2 py-0.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={tempBudget}
                  onChange={(e) => setTempBudget(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  min="1"
                />
                <button
                  onClick={handleSave}
                  className="p-1 rounded bg-emerald-500 text-white hover:bg-emerald-600 transition-colors cursor-pointer"
                  aria-label="Save budget cap"
                >
                  <FiCheck className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleCancel}
                  className="p-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  aria-label="Cancel budget cap edit"
                >
                  <FiX className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 group">
                <span className="text-lg font-semibold text-slate-700 dark:text-slate-300">
                  {formatCurrency(budgetCap)}
                </span>
                <button
                  onClick={() => {
                    setTempBudget(budgetCap);
                    setIsEditing(true);
                  }}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-all cursor-pointer"
                  aria-label="Edit budget cap"
                >
                  <FiEdit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Percentage Indicator Badge */}
        <div className="flex items-center gap-2">
          <span className={`text-2xl font-black ${progressConfig.textColor}`}>
            {percentage}%
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            utilized
          </span>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="h-3 w-full bg-slate-200/60 dark:bg-slate-800/60 rounded-full overflow-hidden mb-3">
        <div
          style={{ width: `${Math.min(percentage, 100)}%` }}
          className={`h-full rounded-full transition-all duration-1000 ease-out ${progressConfig.barColor}`}
        />
      </div>

      {/* Alert Warning */}
      {progressConfig.exceeded && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-600/10 text-rose-600 dark:text-rose-400 text-xs font-semibold animate-bounce mt-2 border border-rose-500/20">
          <FiAlertTriangle className="w-4 h-4 shrink-0" />
          <span>⚠ Budget Exceeded This Month</span>
        </div>
      )}
    </div>
  );
}
