import { useContext, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ExpenseContext } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/currencyFormatter';
import { FiBarChart2 } from 'react-icons/fi';
import EmptyState from '../Shared/EmptyState';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 rounded-xl text-xs space-y-1 shadow-lg" style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}>
        <p className="font-bold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        {payload.map((item, idx) => (
          <p key={idx} className="flex justify-between gap-4">
            <span className="capitalize" style={{ color: 'var(--text-tertiary)' }}>{item.name}:</span>
            <span className="font-bold" style={{ color: item.name === 'income' ? 'var(--color-income)' : 'var(--color-expense)' }}>
              {formatCurrency(item.value)}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

/**
 * IncomeExpenseBarChart - Renders side-by-side comparative bars of income and expense grouped by month.
 */
export default function IncomeExpenseBarChart() {
  const { filteredTransactions, theme } = useContext(ExpenseContext);

  const chartData = useMemo(() => {
    const months = {};

    filteredTransactions.forEach((t) => {
      const d = new Date(t.date);
      if (isNaN(d.getTime())) return;

      const year = d.getFullYear();
      const monthNum = d.getMonth();
      const key = `${year}-${String(monthNum + 1).padStart(2, '0')}`;
      const monthName = d.toLocaleDateString('en-IN', { month: 'short' });
      const label = `${monthName} ${String(year).slice(-2)}`;

      if (!months[key]) {
        months[key] = { key, label, income: 0, expense: 0 };
      }

      const amt = Number(t.amount) || 0;
      if (t.type === 'income') {
        months[key].income += amt;
      } else if (t.type === 'expense') {
        months[key].expense += amt;
      }
    });

    // Sort chronologically
    return Object.values(months).sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredTransactions]);

  const hasData = chartData.some((item) => item.income > 0 || item.expense > 0);

  if (!hasData) {
    return (
      <div className="glass-panel p-6 flex flex-col justify-center min-h-[360px]">
        <h3 className="text-md font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Income vs Expenses</h3>
        <EmptyState
          title="No transaction history"
          message="No records found in this range. Add transactions to see comparisons."
          icon={FiBarChart2}
        />
      </div>
    );
  }

  // Custom tooltips styling matching dark and light mode

  return (
    <div className="glass-panel p-6 flex flex-col min-h-[360px]">
      <h3 className="text-md font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
        Income vs Expenses
      </h3>
      <p className="text-xs font-medium mb-4" style={{ color: 'var(--text-muted)' }}>
        Comparative flow aggregates sorted chronologically
      </p>

      <div className="flex-1 min-h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 5, left: -15, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 10, fontWeight: 500 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `₹${val >= 1000 ? (val / 1000) + 'k' : val}`}
              tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 10, fontWeight: 500 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: theme === 'dark' ? '#1e293b/30' : '#f8fafc' }} />
            <Legend
              iconType="circle"
              iconSize={8}
              verticalAlign="bottom"
              formatter={(value) => (
                <span className="text-xs font-semibold capitalize" style={{ color: 'var(--text-tertiary)' }}>
                  {value}
                </span>
              )}
              wrapperStyle={{ paddingTop: '15px' }}
            />
            <Bar
              dataKey="income"
              name="income"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              animationBegin={100}
              animationDuration={800}
            />
            <Bar
              dataKey="expense"
              name="expense"
              fill="#F43F5E"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              animationBegin={200}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
