import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheck, FiRefreshCw, FiUser, FiSliders, FiLogOut } from 'react-icons/fi';
import { ExpenseContext } from '../context/ExpenseContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currencyFormatter';
import SectionHeader from '../components/Shared/SectionHeader';

const SuccessBanner = ({ message }) => (
  <div
    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold mb-4 animate-fade-in"
    style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.20)', color: '#059669' }}
  >
    <FiCheck className="w-4 h-4 shrink-0" />
    <span>{message}</span>
  </div>
);

/**
 * Settings — User profile, budget preferences, and app configuration.
 */
export default function Settings() {
  const { budgetCap, updateBudgetCap, resetAllData } = useContext(ExpenseContext);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tempBudget, setTempBudget] = useState(budgetCap);
  const [budgetSuccess, setBudgetSuccess] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleBudgetSave = (e) => {
    e.preventDefault();
    const val = Number(tempBudget);
    if (!isNaN(val) && val > 0) {
      updateBudgetCap(val);
      setBudgetSuccess(true);
      setTimeout(() => setBudgetSuccess(false), 2500);
    }
  };

  const handleDataReset = () => {
    if (window.confirm('This will clear your local preferences (budget cap, filters). Your data in the database is unaffected. Proceed?')) {
      resetAllData();
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    }
  };



  return (
    <div className="space-y-5 max-w-3xl animate-fade-in-up">

      <SectionHeader title="Settings" description="Manage your profile preferences and application configuration." />

      {/* Profile Info (read from AuthContext — real data from DB) */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.10)', color: 'var(--brand-primary)' }}>
            <FiUser className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>User Profile</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="field-label">Username</label>
            <div className="field-input" style={{ background: 'var(--surface-sunken)', cursor: 'default', opacity: 0.8, display: 'flex', alignItems: 'center' }}>
              {user?.username || '—'}
            </div>
          </div>
          <div>
            <label className="field-label">Email Address</label>
            <div className="field-input" style={{ background: 'var(--surface-sunken)', cursor: 'default', opacity: 0.8, display: 'flex', alignItems: 'center' }}>
              {user?.email || '—'}
            </div>
          </div>
        </div>
        <p className="text-xs font-medium mt-3" style={{ color: 'var(--text-muted)' }}>
          Profile details are managed via your account. Contact support to update your email.
        </p>
      </div>

      {/* Budget Cap Settings */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.10)', color: '#6366f1' }}>
            <FiSliders className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Expense Limit</h3>
        </div>

        {budgetSuccess && <SuccessBanner message="Monthly budget threshold updated!" />}

        <form onSubmit={handleBudgetSave} className="space-y-4 max-w-md">
          <div>
            <label htmlFor="st-budget" className="field-label">Monthly Budget Cap (INR)</label>
            <div className="flex gap-3">
              <input
                id="st-budget"
                type="number"
                value={tempBudget}
                onChange={(e) => setTempBudget(e.target.value)}
                className="field-input flex-1"
              />
              <button type="submit" className="btn btn-primary shrink-0">Apply</button>
            </div>
          </div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Current cap: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(budgetCap)}</strong> per month
          </p>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="p-6 rounded-2xl" style={{ background: 'rgba(244,63,94,0.04)', border: '1.5px solid rgba(244,63,94,0.20)' }}>
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#f43f5e', color: '#fff' }}>
            <FiRefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>
              Reset Local Preferences
            </h3>
            <p className="text-xs font-medium max-w-lg mb-4 leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>
              Clears your local budget cap and UI preferences. Your transactions, accounts, and goals stored in the database are unaffected.
            </p>
            <button onClick={handleDataReset} className="btn btn-danger text-xs">
              Reset Preferences
            </button>
          </div>
        </div>
      </div>

      {/* Log Out */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Sign Out</h3>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              End your current session. You'll be redirected to the login page.
            </p>
          </div>
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="btn flex items-center gap-2"
            style={{
              background: 'rgba(244,63,94,0.08)',
              color: '#f43f5e',
              border: '1px solid rgba(244,63,94,0.25)',
              fontWeight: 700,
              cursor: isLoggingOut ? 'not-allowed' : 'pointer',
              opacity: isLoggingOut ? 0.6 : 1,
            }}
          >
            <FiLogOut className="w-4 h-4" />
            {isLoggingOut ? 'Signing out…' : 'Log Out'}
          </button>
        </div>
      </div>

    </div>
  );
}
