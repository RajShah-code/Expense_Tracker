import { useContext } from 'react';
import { FiDownload } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';
import { exportToCSV } from '../../utils/csvExport';

/**
 * DataExportButton - Client-side exporter component.
 * Exports the currently visible (filtered) list of transactions.
 */
export default function DataExportButton() {
  const { filteredTransactions } = useContext(ExpenseContext);

  const handleExport = () => {
    if (filteredTransactions.length === 0) return;
    exportToCSV(filteredTransactions, 'expense_report.csv');
  };

  const isDisabled = filteredTransactions.length === 0;

  return (
    <button
      onClick={handleExport}
      disabled={isDisabled}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm transition-all duration-300 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:scale-102 active:scale-98 ${
        isDisabled
          ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
      aria-label="Export transaction history to CSV file"
    >
      <FiDownload className={`w-4 h-4 ${isDisabled ? '' : 'text-emerald-500'}`} />
      <span>Export CSV</span>
    </button>
  );
}
