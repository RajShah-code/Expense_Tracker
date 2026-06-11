import { useContext, useState, useMemo } from 'react';
import {
  FiPlusCircle,
  FiTarget,
  FiClock,
  FiCheckCircle,
  FiTrash2,
  FiChevronDown,
} from 'react-icons/fi';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import SectionHeader from '../components/Shared/SectionHeader';

const PRIORITIES = ['high', 'medium', 'low'];

const priorityStyles = {
  high:   { badge: 'badge-rose',   label: 'High' },
  medium: { badge: 'badge-amber',  label: 'Medium' },
  low:    { badge: 'badge-slate',  label: 'Low' },
};

/**
 * Goals - Savings Goals tracker with contributions and forecasts.
 */
export default function Goals() {
  const { transactions, accounts, goals, addGoal, deleteGoal, contributeToGoal, dataLoading } = useContext(ExpenseContext);

  const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '', targetDate: '', priority: 'medium' });
  const [contrib, setContrib] = useState({ goalId: '', accountId: '', amount: '' });
  const [goalErrors, setGoalErrors] = useState({});
  const [contribErrors, setContribErrors] = useState({});
  const [activeContribId, setActiveContribId] = useState(null);

  const monthlySavingsRate = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    let inc = 0, exp = 0;
    transactions.forEach((t) => {
      const d = new Date(t.date);
      if (isNaN(d.getTime()) || d < startOfMonth) return;
      if (t.type === 'income') inc += Number(t.amount);
      else if (t.type === 'expense') exp += Number(t.amount);
    });
    return inc - exp;
  }, [transactions]);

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
          Loading goals data…
        </span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!newGoal.name.trim()) errs.name = 'Goal name is required';
    if (!newGoal.targetAmount || Number(newGoal.targetAmount) <= 0) errs.targetAmount = 'Target amount must be positive';
    if (!newGoal.targetDate) errs.targetDate = 'Target date is required';
    setGoalErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addGoal({ name: newGoal.name.trim(), targetAmount: Number(newGoal.targetAmount), targetDate: newGoal.targetDate, priority: newGoal.priority });
    setNewGoal({ name: '', targetAmount: '', targetDate: '', priority: 'medium' });
    setGoalErrors({});
  };

  const handleContribSubmit = (e, goalId) => {
    e.preventDefault();
    const errs = {};
    if (!contrib.accountId) errs.accountId = 'Source account required';
    if (!contrib.amount || Number(contrib.amount) <= 0) errs.amount = 'Amount must be positive';
    setContribErrors(errs);
    if (Object.keys(errs).length > 0) return;

    contributeToGoal(goalId, contrib.accountId, Number(contrib.amount));
    setContrib({ goalId: '', accountId: '', amount: '' });
    setActiveContribId(null);
    setContribErrors({});
  };

  const getGoalPrediction = (goal) => {
    const remaining = Number(goal.targetAmount) - Number(goal.currentAmount);
    if (remaining <= 0) return 'Goal Completed! 🎉';
    if (monthlySavingsRate <= 0) return 'Deficit savings. Increase monthly reserves to complete this goal.';
    const months = Math.ceil(remaining / monthlySavingsRate);
    const targetMonths = Math.ceil(Math.abs(new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24 * 30.4));
    if (months <= targetMonths) return `On Track: Complete in ~${months} months at ₹${monthlySavingsRate.toLocaleString('en-IN')}/mo.`;
    return `Behind schedule: Needs ₹${Math.round(remaining / Math.max(targetMonths, 1)).toLocaleString('en-IN')}/mo to hit deadline.`;
  };

  return (
    <div className="space-y-5 animate-fade-in-up">

      <SectionHeader title="Goals" description="Set, track, and fund your savings targets with monthly forecasts." />

      {/* Goal Cards Grid */}
      {goals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const pct = Math.round((goal.currentAmount / goal.targetAmount) * 100) || 0;
            const remaining = Number(goal.targetAmount) - Number(goal.currentAmount);
            const isCompleted = remaining <= 0;
            const isContribOpen = activeContribId === goal.id;
            const pStyle = priorityStyles[goal.priority] || priorityStyles.medium;

            return (
              <div
                key={goal.id}
                className="glass-card p-6"
                style={isCompleted ? {
                  borderColor: 'rgba(16,185,129,0.25)',
                  background: 'rgba(16,185,129,0.04)',
                } : {}}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2.5 rounded-xl flex items-center justify-center shrink-0"
                      style={isCompleted
                        ? { background: 'rgba(16,185,129,0.15)', color: '#10b981' }
                        : { background: 'var(--surface-sunken)', color: 'var(--text-muted)' }
                      }
                    >
                      {isCompleted ? <FiCheckCircle className="w-5 h-5" /> : <FiTarget className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="text-sm font-extrabold leading-tight" style={{ color: 'var(--text-primary)' }}>
                        {goal.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`badge ${pStyle.badge}`} style={{ fontSize: '9px' }}>{pStyle.label} Priority</span>
                        <span className="text-[10px] font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                          <FiClock className="w-3 h-3" />
                          {goal.targetDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button onClick={() => deleteGoal(goal.id)} className="btn-ghost p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }} aria-label="Delete goal">
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Progress */}
                <div className="space-y-2 my-4">
                  <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                    <span>Current: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(goal.currentAmount)}</strong></span>
                    <span>Target: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(goal.targetAmount)}</strong></span>
                  </div>
                  <div className="progress-track" style={{ height: '8px' }}>
                    <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    <span>{pct}% Completed</span>
                    {!isCompleted && <span>{formatCurrency(remaining)} remaining</span>}
                  </div>
                </div>

                {/* Forecast */}
                <div
                  className="p-3 rounded-xl text-[10px] font-semibold leading-relaxed"
                  style={{ background: 'var(--surface-sunken)', color: 'var(--text-tertiary)', border: '1px solid var(--surface-divider)' }}
                >
                  {getGoalPrediction(goal)}
                </div>

                {/* Contribute Section */}
                {!isCompleted && (
                  <div className="mt-4">
                    {isContribOpen ? (
                      <form onSubmit={(e) => handleContribSubmit(e, goal.id)} className="space-y-3 p-3 rounded-xl" style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)' }}>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="field-label" style={{ fontSize: '9px' }}>Pay From</label>
                            <div className="relative">
                              <select value={contrib.accountId} onChange={(e) => setContrib({ ...contrib, accountId: e.target.value })} className={`field-select py-2 ${contribErrors.accountId ? 'field-error' : ''}`} style={{ fontSize: '11px' }}>
                                <option value="">Select account</option>
                                {accounts.filter((a) => !a.hidden).map((acc) => (
                                  <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance.toLocaleString('en-IN')})</option>
                                ))}
                              </select>
                              <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                            </div>
                            {contribErrors.accountId && <p className="field-error-msg">{contribErrors.accountId}</p>}
                          </div>
                          <div>
                            <label className="field-label" style={{ fontSize: '9px' }}>Amount</label>
                            <input type="number" placeholder="0" value={contrib.amount} onChange={(e) => setContrib({ ...contrib, amount: e.target.value })} className={`field-input py-2 ${contribErrors.amount ? 'field-error' : ''}`} style={{ fontSize: '11px' }} />
                            {contribErrors.amount && <p className="field-error-msg">{contribErrors.amount}</p>}
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-1.5" style={{ borderTop: '1px solid var(--surface-divider)' }}>
                          <button type="button" onClick={() => { setActiveContribId(null); setContribErrors({}); }} className="btn btn-secondary text-[10px] py-1.5">Cancel</button>
                          <button type="submit" className="btn btn-primary text-[10px] py-1.5">Allocate Funds</button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => { setContrib({ goalId: goal.id, accountId: '', amount: '' }); setActiveContribId(goal.id); }}
                        className="w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        style={{
                          background: 'var(--brand-primary-light)',
                          color: 'var(--brand-primary)',
                          border: '1px solid rgba(16,185,129,0.20)',
                        }}
                      >
                        Allocate Reserves
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {goals.length === 0 && (
        <div className="glass-panel p-12 text-center">
          <div className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--surface-sunken)', color: 'var(--text-muted)' }}>
            <FiTarget className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-tertiary)' }}>No goals yet. Create one below to start tracking!</p>
        </div>
      )}

      {/* Add Goal Form */}
      <div className="glass-panel p-6 max-w-2xl">
        <span className="section-label block mb-5">Establish Savings Goal</span>
        <form onSubmit={handleGoalSubmit} className="space-y-4">

          <div>
            <label htmlFor="goal-name" className="field-label">Goal Name / Target</label>
            <input id="goal-name" type="text" placeholder="e.g. European Summer Trip" value={newGoal.name} onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })} className={`field-input ${goalErrors.name ? 'field-error' : ''}`} />
            {goalErrors.name && <p className="field-error-msg">{goalErrors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="goal-amt" className="field-label">Target Amount (INR)</label>
              <input id="goal-amt" type="number" placeholder="0" value={newGoal.targetAmount} onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })} className={`field-input ${goalErrors.targetAmount ? 'field-error' : ''}`} />
              {goalErrors.targetAmount && <p className="field-error-msg">{goalErrors.targetAmount}</p>}
            </div>
            <div>
              <label htmlFor="goal-date" className="field-label">Target Date</label>
              <input id="goal-date" type="date" value={newGoal.targetDate} onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })} className={`field-input ${goalErrors.targetDate ? 'field-error' : ''}`} />
              {goalErrors.targetDate && <p className="field-error-msg">{goalErrors.targetDate}</p>}
            </div>
            <div>
              <label htmlFor="goal-pri" className="field-label">Priority</label>
              <div className="relative">
                <select id="goal-pri" value={newGoal.priority} onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value })} className="field-select">
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)} Priority</option>)}
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            <FiPlusCircle className="w-4 h-4" />
            <span>Establish Goal</span>
          </button>
        </form>
      </div>

    </div>
  );
}
