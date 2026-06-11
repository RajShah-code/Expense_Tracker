import { useContext, useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ExpenseContext } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/currencyFormatter';
import { FiTrendingUp } from 'react-icons/fi';
import ExpenseCategoryChart from './ExpenseCategoryChart';
import IncomeExpenseBarChart from './IncomeExpenseBarChart';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 rounded-xl text-xs space-y-1 shadow-lg" style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}>
        <p className="font-bold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        <div className="space-y-0.5">
          <p className="flex justify-between gap-4">
            <span style={{ color: 'var(--text-tertiary)' }}>Income:</span>
            <span className="font-bold" style={{ color: 'var(--color-income)' }}>{formatCurrency(payload[0].value)}</span>
          </p>
          <p className="flex justify-between gap-4">
            <span style={{ color: 'var(--text-tertiary)' }}>Expenses:</span>
            <span className="font-bold" style={{ color: 'var(--color-expense)' }}>{formatCurrency(payload[1].value)}</span>
          </p>
          <p className="flex justify-between gap-4 pt-1 mt-1" style={{ borderTop: '1px solid var(--surface-divider)' }}>
            <span style={{ color: 'var(--text-tertiary)' }}>Net Savings:</span>
            <span className="font-bold" style={{ color: payload[2].value >= 0 ? '#06b6d4' : 'var(--color-expense)' }}>
              {formatCurrency(payload[2].value)}
            </span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

/**
 * AnalyticsDashboard - Assembles all charts and displays the 6-month visual summary trend.
 */
export default function AnalyticsDashboard() {
  const { transactions, theme } = useContext(ExpenseContext);

  // Compute 6-month aggregates chronologically ending at current month
  const trendData = useMemo(() => {
    const data = [];
    const now = new Date();

    // Create 6 slots
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = d.getMonth();
      const key = `${year}-${String(monthNum + 1).padStart(2, '0')}`;
      const monthLabel = d.toLocaleDateString('en-IN', { month: 'short' });
      const label = `${monthLabel} ${String(year).slice(-2)}`;

      data.push({
        key,
        label,
        income: 0,
        expense: 0,
        savings: 0,
      });
    }

    // Accumulate transaction values into slots
    transactions.forEach((t) => {
      const tDate = new Date(t.date);
      if (isNaN(tDate.getTime())) return;

      const year = tDate.getFullYear();
      const monthNum = tDate.getMonth();
      const key = `${year}-${String(monthNum + 1).padStart(2, '0')}`;

      const bucket = data.find((item) => item.key === key);
      if (bucket) {
        const amt = Number(t.amount) || 0;
        if (t.type === 'income') {
          bucket.income += amt;
        } else if (t.type === 'expense') {
          bucket.expense += amt;
        }
      }
    });

    // Compute savings
    data.forEach((bucket) => {
      bucket.savings = bucket.income - bucket.expense;
    });

    return data;
  }, [transactions]);

  return (
    <div className="space-y-6">
      
      {/* 6-Month Trend Overview Banner */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-2 mb-1">
          <FiTrendingUp className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
          <h3 className="text-md font-bold" style={{ color: 'var(--text-primary)' }}>
            6-Month Cash Flow Trend
          </h3>
        </div>
        <p className="text-xs font-medium mb-6" style={{ color: 'var(--text-muted)' }}>
          Historical overview of total earnings, spending patterns, and net monthly reserves
        </p>

        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                </linearGradient>
              </defs>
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
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                verticalAlign="bottom"
                formatter={(value) => (
                  <span className="text-xs font-semibold capitalize" style={{ color: 'var(--text-tertiary)' }}>
                    {value}
                  </span>
                )}
                wrapperStyle={{ paddingTop: '20px' }}
              />
              <Area
                type="monotone"
                dataKey="income"
                name="income"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorIncome)"
                animationDuration={1000}
              />
              <Area
                type="monotone"
                dataKey="expense"
                name="expense"
                stroke="#F43F5E"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorExpense)"
                animationDuration={1000}
              />
              <Area
                type="monotone"
                dataKey="savings"
                name="net savings"
                stroke="#06B6D4"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorSavings)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid containing Category & Bar comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseCategoryChart />
        <IncomeExpenseBarChart />
      </div>

    </div>
  );
}
