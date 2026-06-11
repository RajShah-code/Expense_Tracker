import { useContext, useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { ExpenseContext } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/currencyFormatter';
import { FiPieChart } from 'react-icons/fi';
import EmptyState from '../Shared/EmptyState';

const CATEGORY_COLORS = {
  food: '#F97316',        // Orange
  transport: '#3B82F6',   // Blue
  rent: '#F43F5E',        // Rose
  entertainment: '#A855F7',// Purple
  shopping: '#F59E0B',    // Amber
  utilities: '#14B8A6',    // Teal
  health: '#10B981',       // Emerald
  education: '#6366F1',    // Indigo
};

const DEFAULT_COLOR = '#64748B'; // Slate

const CustomTooltip = ({ active, payload, totalExpense }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percent = totalExpense > 0 ? ((data.value / totalExpense) * 100).toFixed(1) : '0.0';
    return (
      <div className="p-3 rounded-xl text-xs space-y-1 shadow-lg" style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}>
        <p className="font-bold">{data.name}</p>
        <p className="font-medium" style={{ color: 'var(--brand-primary)' }}>{formatCurrency(data.value)}</p>
        <p className="font-semibold" style={{ color: 'var(--text-muted)' }}>{percent}% of total</p>
      </div>
    );
  }
  return null;
};

/**
 * ExpenseCategoryChart - Visualizes category distributions for expenses.
 */
export default function ExpenseCategoryChart() {
  const { filteredTransactions, theme } = useContext(ExpenseContext);

  const chartData = useMemo(() => {
    const categoriesMap = {};
    
    filteredTransactions.forEach((t) => {
      if (t.type !== 'expense') return;
      const cat = t.category;
      const amt = Number(t.amount) || 0;
      categoriesMap[cat] = (categoriesMap[cat] || 0) + amt;
    });

    return Object.entries(categoriesMap).map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name.toLowerCase()] || DEFAULT_COLOR,
    }));
  }, [filteredTransactions]);

  const totalExpense = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData]);

  if (totalExpense === 0) {
    return (
      <div className="glass-panel p-6 flex flex-col justify-center min-h-[360px]">
        <h3 className="text-md font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Expenses by Category</h3>
        <EmptyState
          title="No expense data"
          message="Adjust your filters or add expense transactions to view category breakdowns."
          icon={FiPieChart}
        />
      </div>
    );
  }

  // Custom tooltips styling matching dark and light mode

  return (
    <div className="glass-panel p-6 flex flex-col min-h-[360px]">
      <h3 className="text-md font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
        Expenses by Category
      </h3>
      <p className="text-xs font-medium mb-4" style={{ color: 'var(--text-muted)' }}>
        Outflow allocation across {chartData.length} active fields
      </p>

      <div className="flex-1 min-h-[240px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
              animationBegin={0}
              animationDuration={600}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke={theme === 'dark' ? '#0f172a' : '#ffffff'} strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip totalExpense={totalExpense} />} />
            <Legend
              iconType="circle"
              iconSize={8}
              verticalAlign="bottom"
              formatter={(value) => {
                const item = chartData.find((d) => d.name === value);
                const percent = item ? ((item.value / totalExpense) * 100).toFixed(0) : 0;
                return (
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                    {value} ({percent}%)
                  </span>
                );
              }}
              wrapperStyle={{ paddingTop: '15px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
