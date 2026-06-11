import { useContext, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import { FiAlertTriangle, FiTrendingUp, FiCheckCircle, FiCalendar } from 'react-icons/fi';
import AnalyticsDashboard from '../components/Analytics/AnalyticsDashboard';

/**
 * Analytics - Advanced financial analysis center.
 */
export default function Analytics() {
  const { transactions, accounts, goals, theme } = useContext(ExpenseContext);

  // 1. Calculate Financial Health Score (0-100)
  const healthMetrics = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    let monthIncome = 0;
    let monthExpense = 0;

    transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      const d = new Date(t.date);
      if (isNaN(d.getTime())) return;

      // Current Month totals
      if (d >= startOfMonth) {
        if (t.type === 'income') monthIncome += amt;
        if (t.type === 'expense') monthExpense += amt;
      }
    });

    const currentAssets = accounts.reduce((sum, a) => sum + Number(a.balance), 0);
    const monthSavings = monthIncome - monthExpense;
    const monthSavingsRate = monthIncome > 0 ? (monthSavings / monthIncome) * 100 : 0;
    const monthExpenseRatio = monthIncome > 0 ? (monthExpense / monthIncome) * 100 : 100;

    let score = 0;

    // A. Savings Rate Factor (max 30 points) - 30% rate earns full points
    if (monthSavingsRate > 0) {
      score += Math.min((monthSavingsRate / 30) * 30, 30);
    }

    // B. Expense Ratio Factor (max 30 points) - expense ratio < 50% earns full points
    if (monthExpenseRatio < 100) {
      score += Math.min(((100 - monthExpenseRatio) / 50) * 30, 30);
    }

    // C. Goals Progress Factor (max 20 points)
    const activeGoals = goals.length;
    if (activeGoals > 0) {
      const avgGoalPct = goals.reduce((sum, g) => {
        const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
        return sum + Math.min(pct, 100);
      }, 0) / activeGoals;
      score += (avgGoalPct / 100) * 20;
    } else {
      score += 15; // default credit
    }

    // D. Cash Flow Factor (max 20 points)
    if (monthSavings > 0) {
      score += 20;
    } else if (monthSavings === 0 && monthIncome > 0) {
      score += 10;
    }

    const roundedScore = Math.max(0, Math.min(Math.round(score), 100));

    // Health Rating
    let rating = 'Poor';
    let ratingColor = 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    if (roundedScore >= 80) {
      rating = 'Excellent';
      ratingColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    } else if (roundedScore >= 60) {
      rating = 'Healthy';
      ratingColor = 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20';
    } else if (roundedScore >= 40) {
      rating = 'Fair';
      ratingColor = 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    }

    return {
      score: roundedScore,
      rating,
      ratingColor,
      monthSavings,
      currentAssets,
    };
  }, [transactions, accounts, goals]);

  // 2. Spending Risk & Overspending Analysis
  const riskAnalysis = useMemo(() => {
    const list = [];
    const expenses = transactions.filter((t) => t.type === 'expense');
    const totalExpenses = expenses.reduce((sum, t) => sum + Number(t.amount), 0);

    const categorySums = {};
    expenses.forEach((t) => {
      categorySums[t.category] = (categorySums[t.category] || 0) + Number(t.amount);
    });

    // Flag category representing more than 35% of total spendings
    Object.entries(categorySums).forEach(([cat, sum]) => {
      const share = totalExpenses > 0 ? (sum / totalExpenses) * 100 : 0;
      if (share > 35 && cat.toLowerCase() !== 'rent') {
        list.push({
          type: 'high-risk',
          text: `High concentration: "${cat}" represents ${Math.round(share)}% of all debited history. Consider dividing allocations.`,
          icon: FiAlertTriangle,
          color: 'text-amber-600 dark:text-amber-450',
        });
      }
    });

    // Flag single transaction larger than 15% of assets
    const assets = healthMetrics.currentAssets;
    expenses.forEach((t) => {
      if (assets > 0 && Number(t.amount) > assets * 0.15) {
        list.push({
          type: 'unusual',
          text: `Large Debit detected: "${t.title}" (₹${Number(t.amount).toLocaleString('en-IN')}) consumes more than 15% of your asset reserves.`,
          icon: FiAlertTriangle,
          color: 'text-rose-500',
        });
      }
    });

    if (list.length === 0) {
      list.push({
        type: 'healthy',
        text: 'Risk indicators are within normal parameters. Allocations are diversified.',
        icon: FiCheckCircle,
        color: 'text-emerald-500',
      });
    }

    return list;
  }, [transactions, healthMetrics]);

  // 3. Asset growth projection (12 months forecast)
  const forecastData = useMemo(() => {
    const data = [];
    const monthlySavings = healthMetrics.monthSavings;
    const startAssets = healthMetrics.currentAssets;
    
    // Fallback default savings speed if zero/deficit
    const savingsSpeed = monthlySavings > 0 ? monthlySavings : 10000;
    
    const now = new Date();

    for (let m = 0; m <= 12; m++) {
      const d = new Date(now.getFullYear(), now.getMonth() + m, 1);
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      const projected = startAssets + (savingsSpeed * m);
      
      data.push({
        month: label,
        assets: projected,
      });
    }

    return {
      data,
      savingsSpeed,
    };
  }, [healthMetrics]);

  // 4. Monthly Spending Heatmap data
  const heatmapData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear(), month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const monthName = now.toLocaleString('en-IN', { month: 'long' });
    const dailyExpenses = {};

    transactions.filter((t) => {
      if (t.type !== 'expense') return false;
      const d = new Date(t.date);
      return d.getFullYear() === year && d.getMonth() === month;
    }).forEach((t) => {
      const day = new Date(t.date).getDate();
      dailyExpenses[day] = (dailyExpenses[day] || 0) + Number(t.amount);
    });

    const grid = [];
    for (let i = 0; i < firstDayIndex; i++) grid.push({ day: null, total: 0 });
    for (let d = 1; d <= daysInMonth; d++) grid.push({ day: d, total: dailyExpenses[d] || 0 });
    return { monthLabel: `${monthName} ${year}`, grid };
  }, [transactions]);

  const getHeatmapStyle = (total) => {
    if (total === 0) return { background: 'var(--surface-sunken)', color: 'var(--text-muted)', border: '1px solid var(--surface-border)' };
    if (total <= 1000) return { background: 'rgba(16,185,129,0.08)', color: '#10b981', border: '1px solid rgba(16,185,129,0.20)' };
    if (total <= 5000) return { background: 'rgba(245,158,11,0.10)', color: '#d97706', border: '1px solid rgba(245,158,11,0.25)' };
    return { background: '#f43f5e', color: '#ffffff', border: '1px solid #e11d48', fontWeight: 800 };
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      
      {/* Executive scoring & projections row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Health Score Gauge Panel (1/3 cols) */}
        <div className="glass-panel lg:col-span-1 p-6 flex flex-col items-center justify-between min-h-[300px]">
          <div className="w-full">
            <div className="section-label block text-left mb-1">Financial Health Rating</div>
            <p className="text-[10px] font-medium mb-6 text-left" style={{ color: 'var(--text-muted)' }}>
              Dynamic ratio calculated from reserves, savings, and target completions
            </p>
          </div>

          {/* Visual Circular gauge */}
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Background circle */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                strokeWidth="10"
                stroke="currentColor"
                style={{ color: 'var(--surface-sunken)' }}
                fill="transparent"
              />
              {/* Value indicator */}
              <circle
                cx="72"
                cy="72"
                r="64"
                strokeWidth="10"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * healthMetrics.score) / 100}
                strokeLinecap="round"
                stroke="currentColor"
                className="text-emerald-500 transition-all duration-1000 ease-out"
                fill="transparent"
              />
            </svg>
            <div className="text-center">
              <span className="text-4xl font-black block leading-none" style={{ color: 'var(--text-primary)' }}>
                {healthMetrics.score}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest mt-1 block" style={{ color: 'var(--text-muted)' }}>
                Health Score
              </span>
            </div>
          </div>

          {/* Health index badge */}
          <div className={`mt-5 px-3 py-1 text-xs font-bold rounded-full border ${healthMetrics.ratingColor}`}>
            Index: {healthMetrics.rating}
          </div>
        </div>

        {/* Projection Forecast Panel (2/3 cols) */}
        <div className="glass-panel lg:col-span-2 p-6 min-h-[300px] flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <FiTrendingUp className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              12-Month Asset Growth Projection
            </h3>
          </div>
          <p className="text-xs font-medium mb-6" style={{ color: 'var(--text-muted)' }}>
            Projections at savings speed of {formatCurrency(forecastData.savingsSpeed)}/mo
          </p>

          <div className="flex-1 min-h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData.data} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 9, fontWeight: 500 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `₹${val >= 100000 ? (val / 100000) + 'L' : (val / 1000) + 'k'}`}
                  tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 9, fontWeight: 500 }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="p-3 rounded-xl text-xs" style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}>
                          <p className="font-bold">{payload[0].payload.month}</p>
                          <p className="font-bold mt-0.5" style={{ color: 'var(--brand-primary)' }}>
                            Assets: {formatCurrency(payload[0].value)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="assets"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ r: 2, fill: '#10B981', strokeWidth: 1 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Spending risk analysis feedback box */}
      <div className="glass-panel p-5">
        <div className="section-label block mb-4">Risk &amp; Vulnerability Analysis</div>
        <div className="space-y-2.5">
          {riskAnalysis.map((risk, index) => {
            const Icon = risk.icon;
            const isRisk = risk.type !== 'healthy';
            return (
              <div
                key={index}
                className="flex items-start gap-3 text-xs font-semibold p-3.5 rounded-xl"
                style={isRisk ? {
                  background: risk.type === 'high-risk' ? 'rgba(245,158,11,0.08)' : 'rgba(244,63,94,0.08)',
                  border: risk.type === 'high-risk' ? '1px solid rgba(245,158,11,0.20)' : '1px solid rgba(244,63,94,0.20)',
                  color: risk.type === 'high-risk' ? '#d97706' : '#f43f5e',
                } : {
                  background: 'rgba(16,185,129,0.06)',
                  border: '1px solid rgba(16,185,129,0.15)',
                  color: '#059669',
                }}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{risk.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Spending Heatmap */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-2 mb-1">
          <FiCalendar className="w-4.5 h-4.5" style={{ color: 'var(--brand-primary)' }} />
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Monthly Spending Heatmap</h3>
        </div>
        <p className="text-xs font-medium mb-5" style={{ color: 'var(--text-muted)' }}>
          Daily expense intensity — {heatmapData.monthLabel}
        </p>

        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <span key={d} className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {heatmapData.grid.map((cell, idx) => {
              if (cell.day === null) return <div key={`e-${idx}`} className="aspect-square" />;
              const style = getHeatmapStyle(cell.total);
              return (
                <div
                  key={`d-${cell.day}`}
                  title={`${heatmapData.monthLabel} ${cell.day}: ${formatCurrency(cell.total)}`}
                  className="aspect-square rounded-lg flex flex-col items-center justify-between p-1 transition-all hover:scale-105 cursor-pointer text-[10px]"
                  style={style}
                >
                  <span className="font-bold block text-left w-full leading-none">{cell.day}</span>
                  {cell.total > 0 && (
                    <span className="text-[8px] font-semibold block text-center">
                      ₹{cell.total >= 1000 ? Math.round(cell.total / 1000) + 'k' : cell.total}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 flex-wrap">
          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Intensity:</span>
          {[
            { label: 'No spend', style: { background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)' } },
            { label: '≤ ₹1k', style: { background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.25)' } },
            { label: '≤ ₹5k', style: { background: 'rgba(245,158,11,0.20)', border: '1px solid rgba(245,158,11,0.35)' } },
            { label: '> ₹5k', style: { background: '#f43f5e', border: '1px solid #e11d48' } },
          ].map(({ label, style }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded" style={style} />
              <span className="text-[10px] font-medium" style={{ color: 'var(--text-tertiary)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Base Dashboard charts assembly */}
      <div className="pt-2" style={{ borderTop: '1px solid var(--surface-divider)' }}>
        <AnalyticsDashboard />
      </div>

    </div>
  );
}
