import { useContext, useState, useMemo } from 'react';
import {
  FiPlusCircle,
  FiSend,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiCheck,
  FiX,
  FiCreditCard,
  FiBriefcase,
  FiTrendingUp,
  FiShield,
  FiSmartphone,
  FiPocket,
  FiChevronDown,
} from 'react-icons/fi';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import SectionHeader from '../components/Shared/SectionHeader';

const ACCOUNT_TYPES = ['Cash', 'Savings', 'Current', 'Wallet', 'Investment', 'Emergency Fund'];

const COLOR_OPTIONS = [
  { value: 'emerald', label: 'Emerald', bg: 'rgba(16,185,129,0.10)', color: '#10b981', border: 'rgba(16,185,129,0.25)' },
  { value: 'blue',   label: 'Blue',    bg: 'rgba(59,130,246,0.10)',  color: '#3b82f6', border: 'rgba(59,130,246,0.25)' },
  { value: 'indigo', label: 'Indigo',  bg: 'rgba(99,102,241,0.10)',  color: '#6366f1', border: 'rgba(99,102,241,0.25)' },
  { value: 'orange', label: 'Orange',  bg: 'rgba(249,115,22,0.10)',  color: '#f97316', border: 'rgba(249,115,22,0.25)' },
  { value: 'cyan',   label: 'Cyan',    bg: 'rgba(6,182,212,0.10)',   color: '#06b6d4', border: 'rgba(6,182,212,0.25)' },
  { value: 'purple', label: 'Purple',  bg: 'rgba(168,85,247,0.10)',  color: '#a855f7', border: 'rgba(168,85,247,0.25)' },
];

const ICON_MAP = {
  FiPocket: FiPocket,
  FiBriefcase: FiBriefcase,
  FiCreditCard: FiCreditCard,
  FiTrendingUp: FiTrendingUp,
  FiSmartphone: FiSmartphone,
  FiShield: FiShield,
};

/**
 * Accounts - Account Management Module.
 */
export default function Accounts() {
  const { accounts, addAccount, updateAccount, deleteAccount, transferFunds, dataLoading } = useContext(ExpenseContext);

  const [newAccount, setNewAccount] = useState({
    name: '', type: ACCOUNT_TYPES[0], balance: '', color: 'emerald', icon: 'FiPocket',
  });
  const [transfer, setTransfer] = useState({ fromAccountId: '', toAccountId: '', amount: '' });
  const [accountErrors, setAccountErrors] = useState({});
  const [transferErrors, setTransferErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const totalAssets = useMemo(() => {
    return accounts.filter((a) => !a.hidden).reduce((sum, a) => sum + Number(a.balance), 0);
  }, [accounts]);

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
          Loading accounts data…
        </span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const handleAccountSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!newAccount.name.trim()) errs.name = 'Account name is required';
    if (newAccount.balance === '' || Number(newAccount.balance) < 0) errs.balance = 'Initial balance must be non-negative';
    setAccountErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addAccount({ name: newAccount.name.trim(), type: newAccount.type, balance: Number(newAccount.balance), color: newAccount.color, icon: newAccount.icon });
    setNewAccount({ name: '', type: ACCOUNT_TYPES[0], balance: '', color: 'emerald', icon: 'FiPocket' });
    setAccountErrors({});
  };

  const handleTransferSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!transfer.fromAccountId) errs.fromAccountId = 'Source account required';
    if (!transfer.toAccountId) errs.toAccountId = 'Target account required';
    if (transfer.fromAccountId && transfer.fromAccountId === transfer.toAccountId) errs.toAccountId = 'Source and target cannot be the same';
    if (!transfer.amount || Number(transfer.amount) <= 0) errs.amount = 'Amount must be positive';
    setTransferErrors(errs);
    if (Object.keys(errs).length > 0) return;

    transferFunds(transfer.fromAccountId, transfer.toAccountId, Number(transfer.amount));
    setTransfer({ fromAccountId: '', toAccountId: '', amount: '' });
    setTransferErrors({});
  };

  const getAccentStyle = (colorVal) => COLOR_OPTIONS.find((c) => c.value === colorVal) || COLOR_OPTIONS[0];

  return (
    <div className="space-y-5 animate-fade-in-up">

      <SectionHeader title="Accounts" description="Manage your bank accounts, wallets, and fund transfers." />

      {/* Total Assets Banner */}
      <div
        className="p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest block mb-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Total Liquid Assets
          </span>
          <div className="text-3xl font-black tracking-tight" style={{ color: '#34d399' }}>
            {formatCurrency(totalAssets)}
          </div>
        </div>
        <p className="text-xs font-medium max-w-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Aggregated sum of all active, unhidden cash, bank, and emergency fund balances.
        </p>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((acc) => {
          const Icon = ICON_MAP[acc.icon] || FiPocket;
          const accent = getAccentStyle(acc.color);
          const isDeleting = confirmDeleteId === acc.id;

          return (
            <div
              key={acc.id}
              className="glass-card p-5 relative"
              style={{ opacity: acc.hidden ? 0.45 : 1 }}
            >
              {/* Card Top: Icon + Name + Actions */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2.5 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: accent.bg, color: accent.color, border: `1px solid ${accent.border}` }}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-extrabold leading-tight" style={{ color: 'var(--text-primary)' }}>
                        {acc.name}
                      </div>
                      {/* FIX 7: Show "Default" badge for undeletable accounts */}
                      {acc.isDeletable === false && (
                        <span
                          className="text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full"
                          style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--brand-primary)', border: '1px solid rgba(16,185,129,0.25)' }}
                        >
                          Default
                        </span>
                      )}
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      {acc.type}
                    </span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={() => updateAccount(acc.id, { pinned: !acc.pinned })}
                    className="p-1.5 rounded-lg transition-colors cursor-pointer text-sm"
                    style={{ color: acc.pinned ? '#f59e0b' : 'var(--text-muted)', background: acc.pinned ? 'rgba(245,158,11,0.10)' : 'transparent' }}
                    title={acc.pinned ? 'Unpin' : 'Pin to Dashboard'}
                  >
                    ★
                  </button>
                  <button
                    onClick={() => updateAccount(acc.id, { hidden: !acc.hidden })}
                    className="btn-ghost p-1.5 rounded-lg"
                    title={acc.hidden ? 'Show account' : 'Hide account'}
                  >
                    {acc.hidden ? <FiEye className="w-4 h-4" /> : <FiEyeOff className="w-4 h-4" />}
                  </button>

                  {/* FIX 7: Only show delete for deletable accounts */}
                  {acc.isDeletable !== false && (
                    isDeleting ? (
                      <div className="flex gap-0.5">
                        <button onClick={() => { deleteAccount(acc.id); setConfirmDeleteId(null); }} className="p-1 rounded text-white cursor-pointer" style={{ background: '#f43f5e' }} aria-label="Confirm">
                          <FiCheck className="w-3 h-3" />
                        </button>
                        <button onClick={() => setConfirmDeleteId(null)} className="btn-ghost p-1 rounded" aria-label="Cancel">
                          <FiX className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => setConfirmDeleteId(acc.id)} className="btn-ghost p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }} aria-label="Delete">
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Balance */}
              <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--surface-divider)' }}>
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Balance</span>
                <span className="text-xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {formatCurrency(acc.balance)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Create Account */}
        <div className="glass-panel p-6">
          <span className="section-label block mb-5">Create New Account</span>
          <form onSubmit={handleAccountSubmit} className="space-y-4">

            <div>
              <label htmlFor="acc-name" className="field-label">Account Label</label>
              <input id="acc-name" type="text" placeholder="e.g. HDFC Salary Account" value={newAccount.name} onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })} className={`field-input ${accountErrors.name ? 'field-error' : ''}`} />
              {accountErrors.name && <p className="field-error-msg">{accountErrors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="acc-type" className="field-label">Account Type</label>
                <div className="relative">
                  <select id="acc-type" value={newAccount.type} onChange={(e) => setNewAccount({ ...newAccount, type: e.target.value })} className="field-select">
                    {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>
              <div>
                <label htmlFor="acc-balance" className="field-label">Opening Balance</label>
                <input id="acc-balance" type="number" placeholder="0" value={newAccount.balance} onChange={(e) => setNewAccount({ ...newAccount, balance: e.target.value })} className={`field-input ${accountErrors.balance ? 'field-error' : ''}`} />
                {accountErrors.balance && <p className="field-error-msg">{accountErrors.balance}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="acc-color" className="field-label">Accent Color</label>
                <div className="relative">
                  <select id="acc-color" value={newAccount.color} onChange={(e) => setNewAccount({ ...newAccount, color: e.target.value })} className="field-select">
                    {COLOR_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>
              <div>
                <label htmlFor="acc-icon" className="field-label">Visual Icon</label>
                <div className="relative">
                  <select id="acc-icon" value={newAccount.icon} onChange={(e) => setNewAccount({ ...newAccount, icon: e.target.value })} className="field-select">
                    <option value="FiPocket">Wallet</option>
                    <option value="FiBriefcase">Briefcase</option>
                    <option value="FiCreditCard">Credit Card</option>
                    <option value="FiTrendingUp">Investment</option>
                    <option value="FiSmartphone">Digital Wallet</option>
                    <option value="FiShield">Emergency</option>
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full mt-2">
              <FiPlusCircle className="w-4 h-4" />
              <span>Add Account</span>
            </button>
          </form>
        </div>

        {/* Transfer Funds */}
        <div className="glass-panel p-6">
          <span className="section-label block mb-5">Transfer Capital</span>
          <form onSubmit={handleTransferSubmit} className="space-y-4">

            <div>
              <label htmlFor="tr-from" className="field-label">Debited Account (From)</label>
              <div className="relative">
                <select id="tr-from" value={transfer.fromAccountId} onChange={(e) => setTransfer({ ...transfer, fromAccountId: e.target.value })} className={`field-select ${transferErrors.fromAccountId ? 'field-error' : ''}`}>
                  <option value="">Select source account</option>
                  {accounts.filter((a) => !a.hidden).map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance.toLocaleString('en-IN')})</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
              {transferErrors.fromAccountId && <p className="field-error-msg">{transferErrors.fromAccountId}</p>}
            </div>

            <div>
              <label htmlFor="tr-to" className="field-label">Credited Account (To)</label>
              <div className="relative">
                <select id="tr-to" value={transfer.toAccountId} onChange={(e) => setTransfer({ ...transfer, toAccountId: e.target.value })} className={`field-select ${transferErrors.toAccountId ? 'field-error' : ''}`}>
                  <option value="">Select target account</option>
                  {accounts.filter((a) => !a.hidden).map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance.toLocaleString('en-IN')})</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
              {transferErrors.toAccountId && <p className="field-error-msg">{transferErrors.toAccountId}</p>}
            </div>

            <div>
              <label htmlFor="tr-amount" className="field-label">Amount to Transfer (INR)</label>
              <input id="tr-amount" type="number" placeholder="0" value={transfer.amount} onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })} className={`field-input ${transferErrors.amount ? 'field-error' : ''}`} />
              {transferErrors.amount && <p className="field-error-msg">{transferErrors.amount}</p>}
            </div>

            <button type="submit" className="btn btn-primary w-full mt-2">
              <FiSend className="w-4 h-4" />
              <span>Initiate Transfer</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
