import { useContext } from 'react';
import { FiFolder, FiFilter, FiRefreshCw } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';
import TransactionCard from './TransactionCard';
import EmptyState from '../Shared/EmptyState';
import { DATE_FILTER_RANGES } from '../../utils/dateFilters';

/**
 * TransactionHistoryList - Feeds and maps filtered lists of transactions.
 */
export default function TransactionHistoryList() {
  const { filteredTransactions, transactions, setFilters, resetAllData } = useContext(ExpenseContext);

  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      dateRange: DATE_FILTER_RANGES.ALL_TIME,
    });
  };

  const isDBEmpty = transactions.length === 0;

  return (
    <div className="space-y-4">
      {filteredTransactions.length === 0 ? (
        isDBEmpty ? (
          <EmptyState
            title="No transactions yet"
            message="Your ledger is currently empty. Start tracking by filling out the transaction panel above!"
            icon={FiFolder}
            action={
              <button
                onClick={resetAllData}
                className="btn btn-primary text-xs"
              >
                <FiRefreshCw className="w-3.5 h-3.5" />
                <span>Seed Mock Data</span>
              </button>
            }
          />
        ) : (
          <EmptyState
            title="No matches found"
            message="No records fit your current search query or date range selectors. Try updating your filters!"
            icon={FiFilter}
            action={
              <button
                onClick={handleClearFilters}
                className="btn btn-secondary text-xs"
              >
                Clear Filters
              </button>
            }
          />
        )
      ) : (
        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
          {filteredTransactions.map((tx) => (
            <TransactionCard key={tx.id} transaction={tx} />
          ))}
        </div>
      )}
    </div>
  );
}
