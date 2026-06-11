import { useContext, useMemo } from 'react';
import { FiTrendingUp, FiTrendingDown, FiActivity } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/currencyFormatter';
import KPIStatCard from './KPIStatCard';

/**
 * DashboardHeader - Aggregates and displays general KPIs: Total Income, Total Expenses, and Net Balance.
 */
export default function DashboardHeader() {
  const { transactions } = useContext(ExpenseContext);

  const { totalIncome, totalExpenses, netBalance } = useMemo(() => {
    let income = 0;
    let expense = 0;
    
    transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') {
        income += amt;
      } else if (t.type === 'expense') {
        expense += amt;
      }
    });

    return {
      totalIncome: income,
      totalExpenses: expense,
      netBalance: income - expense,
    };
  }, [transactions]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
      <KPIStatCard
        title="Total Income"
        value={formatCurrency(totalIncome)}
        icon={FiTrendingUp}
        accentColor="emerald"
        description="Accumulated lifetime income"
      />
      <KPIStatCard
        title="Total Expenses"
        value={formatCurrency(totalExpenses)}
        icon={FiTrendingDown}
        accentColor="rose"
        description="Accumulated lifetime expenses"
      />
      <KPIStatCard
        title="Net Balance"
        value={formatCurrency(netBalance)}
        icon={FiActivity}
        accentColor={netBalance > 0 ? 'emerald' : netBalance < 0 ? 'rose' : 'indigo'}
        description={netBalance >= 0 ? 'Net positive capital' : 'Net negative capital'}
      />
    </div>
  );
}
