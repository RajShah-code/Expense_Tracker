import { useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiTarget,
  FiActivity,
  FiChevronRight,
  FiAlertCircle,
  FiCheckCircle,
  FiAward,
} from 'react-icons/fi';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import KPIStatCard from '../components/Dashboard/KPIStatCard';

/** Reusable panel header row */
function PanelHeader({ label, linkTo, linkLabel = 'Manage' }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <span className="section-label">{label}</span>
      {linkTo && (
        <Link
          to={linkTo}
          className="flex items-center gap-0.5 text-xs font-semibold transition-colors"
          style={{ color: 'var(--brand-primary)' }}
        >
          <span>{linkLabel}</span>
          <FiChevronRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

/**
 * Dashboard Page - Executive overview.
 */
export default function Dashboard() {
  const { transactions, accounts, goals, dataLoading } = useContext(ExpenseContext);

  const metrics = useMemo(() => {
    const totalAssets = accounts
      .filter((a) => !a.hidden)
      .reduce((sum, a) => sum + Number(a.balance), 0);

    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    let thisMonthIncome = 0, thisMonthExpense = 0;
    let lastMonthFoodSum = 0, thisMonthFoodSum = 0;

    transactions.forEach((t) => {
      const d = new Date(t.date);
      if (isNaN(d.getTime())) return;
      const amt = Number(t.amount) || 0;

      if (d >= startOfThisMonth) {
        if (t.type === 'income') thisMonthIncome += amt;
        else if (t.type === 'expense') {
          thisMonthExpense += amt;
          if (t.category.toLowerCase() === 'food') thisMonthFoodSum += amt;
        }
      }
      if (d >= startOfLastMonth && d <= endOfLastMonth) {
        if (t.type === 'expense' && t.category.toLowerCase() === 'food') lastMonthFoodSum += amt;
      }
    });

    const netSavings = thisMonthIncome - thisMonthExpense;
    const savingsRate = thisMonthIncome > 0 ? Math.round((netSavings / thisMonthIncome) * 100) : 0;
    const totalGoalPercent = goals.reduce((sum, g) => {
      return sum + Math.min((g.currentAmount / g.targetAmount) * 100, 100);
    }, 0);
    const goalCompletionPct = goals.length > 0 ? Math.round(totalGoalPercent / goals.length) : 0;

    return { totalAssets, thisMonthIncome, thisMonthExpense, savingsRate, goalCompletionPct, thisMonthFoodSum, lastMonthFoodSum };
  }, [transactions, accounts, goals]);

  const pinnedAccounts = useMemo(() => accounts.filter((a) => a.pinned && !a.hidden), [accounts]);
  const topGoals = useMemo(() => [...goals].sort((a) => a.priority === 'high' ? -1 : 1).slice(0, 3), [goals]);
  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  const insights = useMemo(() => {
    const list = [];
    if (metrics.lastMonthFoodSum > 0 && metrics.thisMonthFoodSum > 0) {
      const rate = Math.round(((metrics.thisMonthFoodSum - metrics.lastMonthFoodSum) / metrics.lastMonthFoodSum) * 100);
      if (rate > 10) list.push({ text: `Food spending increased by ${rate}% this month.`, type: 'alert', icon: FiAlertCircle, color: 'amber' });
      else if (rate < -10) list.push({ text: `Food expense declined by ${Math.abs(rate)}% vs last month!`, type: 'success', icon: FiCheckCircle, color: 'emerald' });
    }
    if (metrics.savingsRate > 25) list.push({ text: `Savings rate is outstanding at ${metrics.savingsRate}%.`, type: 'badge', icon: FiAward, color: 'emerald' });
    else if (metrics.savingsRate < 5 && metrics.thisMonthIncome > 0) list.push({ text: 'Savings rate dropped below 5%. Budget review recommended.', type: 'alert', icon: FiAlertCircle, color: 'rose' });
    if (metrics.thisMonthExpense > metrics.thisMonthIncome && metrics.thisMonthIncome > 0) {
      list.push({ text: 'Monthly expenses exceed income. Drawing from reserves.', type: 'danger', icon: FiAlertCircle, color: 'rose' });
    }
    const nearGoal = goals.find((g) => { const p = (g.currentAmount / g.targetAmount) * 100; return p >= 85 && p < 100; });
    if (nearGoal) {
      list.push({ text: `Goal "${nearGoal.name}" is ${Math.round((nearGoal.currentAmount / nearGoal.targetAmount) * 100)}% complete!`, type: 'info', icon: FiTarget, color: 'indigo' });
    }
    if (list.length === 0) list.push({ text: 'Monthly metrics are stable. Check Accounts to manage transfers.', type: 'info', icon: FiCheckCircle, color: 'slate' });
    return list;
  }, [metrics, goals]);

  const insightColors = {
    emerald: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.20)', text: '#059669' },
    rose:    { bg: 'rgba(244,63,94,0.08)',  border: 'rgba(244,63,94,0.20)',  text: '#e11d48' },
    amber:   { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.20)', text: '#d97706' },
    indigo:  { bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.20)', text: '#4f46e5' },
    slate:   { bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.15)', text: '#475569' },
  };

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
          Loading dashboard data…
        </span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* KPI Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KPIStatCard title="Total Assets" value={formatCurrency(metrics.totalAssets)} icon={FiBriefcase} accentColor="indigo" description="Sum of all liquid accounts" />
        <KPIStatCard title="Monthly Income" value={formatCurrency(metrics.thisMonthIncome)} icon={FiTrendingUp} accentColor="emerald" description="Total credited this month" />
        <KPIStatCard title="Monthly Expenses" value={formatCurrency(metrics.thisMonthExpense)} icon={FiTrendingDown} accentColor="rose" description="Total debited this month" />
        <KPIStatCard title="Disposable Balance" value={formatCurrency(metrics.totalAssets)} icon={FiDollarSign} accentColor={metrics.totalAssets >= 0 ? 'emerald' : 'rose'} description="Available net balance" />
        <KPIStatCard title="Savings Rate" value={`${metrics.savingsRate}%`} icon={FiActivity} accentColor={metrics.savingsRate >= 20 ? 'emerald' : metrics.savingsRate >= 5 ? 'indigo' : 'rose'} description="Percent of income reserved" />
        <KPIStatCard title="Goals Progress" value={`${metrics.goalCompletionPct}%`} icon={FiTarget} accentColor="amber" description="Average target completion" />
      </div>

      {/* Main splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* Left Panel: Accounts + Goals */}
        <div className="space-y-5 lg:col-span-1">

          {/* Pinned Accounts */}
          <div className="glass-panel p-5">
            <PanelHeader label="Pinned Accounts" linkTo="/accounts" />
            {pinnedAccounts.length === 0 ? (
              <p className="text-xs text-center py-4 font-medium" style={{ color: 'var(--text-muted)' }}>
                No pinned accounts. Go to Accounts to pin them.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pinnedAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-3 rounded-xl flex items-center justify-between"
                    style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-divider)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate leading-none" style={{ color: 'var(--text-primary)' }}>
                        {acc.name}
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider block mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {acc.type}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold ml-3 shrink-0" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(acc.balance)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Goal Progress */}
          <div className="glass-panel p-5">
            <PanelHeader label="Goal Targets" linkTo="/goals" />
            {topGoals.length === 0 ? (
              <p className="text-xs text-center py-4 font-medium" style={{ color: 'var(--text-muted)' }}>
                No active goals. Set one to start tracking.
              </p>
            ) : (
              <div className="space-y-4">
                {topGoals.map((goal) => {
                  const pct = Math.round((goal.currentAmount / goal.targetAmount) * 100) || 0;
                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {goal.name}
                        </span>
                        <span className="text-xs font-bold" style={{ color: 'var(--brand-primary)' }}>
                          {pct}%
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                      <div className="flex justify-between text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                        <span>{formatCurrency(goal.currentAmount)}</span>
                        <span>of {formatCurrency(goal.targetAmount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Insights + Recent Activity */}
        <div className="space-y-5 lg:col-span-2">

          {/* Smart Insights */}
          <div className="glass-panel p-5">
            <PanelHeader label="Smart Financial Insights" />
            <div className="space-y-2.5">
              {insights.map((ins, idx) => {
                const Icon = ins.icon;
                const c = insightColors[ins.color] || insightColors.slate;
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl flex items-start gap-3 text-xs font-semibold"
                    style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
                  >
                    <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{ins.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="glass-panel p-5">
            <PanelHeader label="Recent Transactions" linkTo="/transactions" linkLabel="View All" />
            {recentTransactions.length === 0 ? (
              <p className="text-xs text-center py-4 font-medium" style={{ color: 'var(--text-muted)' }}>
                No transaction records available.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--surface-divider)' }}>
                {recentTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const account = accounts.find((a) => a.id === tx.accountId);
                  return (
                    <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                          {tx.title}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
                          <span className="uppercase tracking-wider">{tx.category}</span>
                          <span>•</span>
                          <span>{account ? account.name : 'Unknown'}</span>
                        </div>
                      </div>
                      <span
                        className="text-xs font-bold shrink-0"
                        style={{ color: isIncome ? 'var(--color-income)' : 'var(--color-expense)' }}
                      >
                        {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
