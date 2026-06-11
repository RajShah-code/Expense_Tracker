import { useState, useContext, useEffect } from 'react';
import { FiX, FiPlus } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Bonus', 'Rental Income'];
const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Rent', 'Entertainment', 'Shopping', 'Utilities', 'Health', 'Education', 'Savings'];

/**
 * TransactionDrawer - Premium slide-over drawer for adding transactions.
 */
export default function TransactionDrawer({ isOpen, onClose }) {
  const { accounts, goals, addTransaction, addGoal } = useContext(ExpenseContext);

  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const [txType, setTxType] = useState('expense');
  const [formData, setFormData] = useState({
    title: '', amount: '', category: EXPENSE_CATEGORIES[0],
    accountId: '', date: getTodayString(), notes: '', goalId: '',
  });
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalData, setGoalData] = useState({ name: '', targetAmount: '', targetDate: '', priority: 'medium' });
  const [errors, setErrors] = useState({});
  const [goalErrors, setGoalErrors] = useState({});

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setFormData({
        title: '', amount: '',
        category: txType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
        accountId: accounts[0]?.id || '',
        date: getTodayString(), notes: '', goalId: goals[0]?.id || '',
      });
      setErrors({});
      setShowGoalForm(false);
    }
  }

  useEffect(() => {
    const handleEscape = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleGoalInputChange = (e) => {
    const { name, value } = e.target;
    setGoalData((prev) => ({ ...prev, [name]: value }));
    if (goalErrors[name]) setGoalErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (txType !== 'contribution') {
      if (!formData.title.trim()) errs.title = 'Title/Payee is required';
      if (formData.title.trim().length < 3) errs.title = 'Title must be at least 3 characters';
    }
    if (!formData.amount || Number(formData.amount) <= 0) errs.amount = 'Amount must be a positive number';
    if (!formData.accountId) errs.accountId = 'Select a payment account';
    if (txType === 'contribution' && !formData.goalId) errs.goalId = 'Select a savings goal';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateGoal = () => {
    const errs = {};
    if (!goalData.name.trim()) errs.name = 'Goal name is required';
    if (!goalData.targetAmount || Number(goalData.targetAmount) <= 0) errs.targetAmount = 'Target amount must be positive';
    if (!goalData.targetDate) errs.targetDate = 'Target date is required';
    setGoalErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!validateGoal()) return;
    try {
      const newG = await addGoal({
        name: goalData.name.trim(),
        targetAmount: Number(goalData.targetAmount),
        targetDate: goalData.targetDate,
        priority: goalData.priority,
      });
      setFormData((prev) => ({ ...prev, goalId: newG.id }));
      setShowGoalForm(false);
      setGoalData({ name: '', targetAmount: '', targetDate: '', priority: 'medium' });
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const payload = { amount: Number(formData.amount), accountId: formData.accountId, date: formData.date, notes: formData.notes.trim() };
      if (txType === 'income') { payload.title = formData.title.trim(); payload.type = 'income'; payload.category = formData.category; }
      else if (txType === 'expense') { payload.title = formData.title.trim(); payload.type = 'expense'; payload.category = formData.category; }
      else if (txType === 'contribution') {
        const targetGoal = goals.find((g) => g.id === formData.goalId);
        payload.title = `Goal Contribution: ${targetGoal?.name || 'Goal'}`;
        payload.type = 'expense'; payload.category = 'Savings'; payload.goalId = formData.goalId;
      }
      await addTransaction(payload);
      onClose();
    } catch (err) { console.error(err); }
  };

  const typeConfig = {
    expense:      { label: 'Expense',     color: '#f43f5e', activeBg: 'rgba(244,63,94,0.10)',   border: 'rgba(244,63,94,0.25)' },
    income:       { label: 'Income',      color: '#10b981', activeBg: 'rgba(16,185,129,0.10)',  border: 'rgba(16,185,129,0.25)' },
    contribution: { label: 'Goal',        color: '#6366f1', activeBg: 'rgba(99,102,241,0.10)',  border: 'rgba(99,102,241,0.25)' },
  };

  const activeType = typeConfig[txType];

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
      />

      {/* Panel */}
      <div
        className={`relative w-full max-w-md h-full shadow-2xl flex flex-col z-10 transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ background: 'var(--surface-elevated)', borderLeft: '1px solid var(--surface-border)' }}
      >
        {/* Header */}
        <div
          className="h-16 flex items-center justify-between px-6 shrink-0"
          style={{ borderBottom: '1px solid var(--surface-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: activeType.activeBg, border: `1px solid ${activeType.border}` }}
            >
              <FiPlus className="w-4 h-4" style={{ color: activeType.color }} />
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Add Transaction
            </h3>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg" aria-label="Close drawer">
            <FiX className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Type Toggle */}
          <div>
            <span className="field-label">Transaction Mode</span>
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-xl mt-1"
              style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)' }}
            >
              {['expense', 'income', 'contribution'].map((type) => {
                const cfg = typeConfig[type];
                const isActive = txType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setTxType(type);
                      setFormData((prev) => ({
                        ...prev,
                        category: type === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
                      }));
                    }}
                    className="py-2 text-[11px] font-bold uppercase rounded-lg transition-all cursor-pointer truncate"
                    style={isActive ? {
                      background: cfg.activeBg,
                      color: cfg.color,
                      border: `1px solid ${cfg.border}`,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    } : {
                      color: 'var(--text-muted)',
                      background: 'transparent',
                    }}
                  >
                    {type === 'contribution' ? 'Goal' : type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Title */}
            {txType !== 'contribution' && (
              <div>
                <label htmlFor="dr-title" className="field-label">Title / Payee</label>
                <input
                  id="dr-title"
                  name="title"
                  type="text"
                  placeholder="e.g. Amazon Purchase or Monthly Salary"
                  value={formData.title}
                  onChange={handleInputChange}
                  className={`field-input ${errors.title ? 'field-error' : ''}`}
                />
                {errors.title && <p className="field-error-msg">{errors.title}</p>}
              </div>
            )}

            {/* Amount */}
            <div>
              <label htmlFor="dr-amount" className="field-label">Amount (INR)</label>
              <input
                id="dr-amount"
                name="amount"
                type="number"
                placeholder="0"
                value={formData.amount}
                onChange={handleInputChange}
                className={`field-input ${errors.amount ? 'field-error' : ''}`}
              />
              {errors.amount && <p className="field-error-msg">{errors.amount}</p>}
            </div>

            {/* Account */}
            <div>
              <label htmlFor="dr-account" className="field-label">
                {txType === 'income' ? 'Deposit Into Account' : 'Pay From Account'}
              </label>
              <select
                id="dr-account"
                name="accountId"
                value={formData.accountId}
                onChange={handleInputChange}
                className={`field-select ${errors.accountId ? 'field-error' : ''}`}
              >
                <option value="" disabled>Select account</option>
                {accounts.filter((a) => !a.hidden).map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} (₹{acc.balance.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
              {errors.accountId && <p className="field-error-msg">{errors.accountId}</p>}
            </div>

            {/* Goal Contribution Section */}
            {txType === 'contribution' && (
              <div
                className="space-y-3 p-4 rounded-xl"
                style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)' }}
              >
                <div className="flex items-center justify-between">
                  <label htmlFor="dr-goal" className="field-label mb-0">Select Savings Goal</label>
                  <button
                    type="button"
                    onClick={() => setShowGoalForm(!showGoalForm)}
                    className="text-[11px] font-bold transition-colors cursor-pointer"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    {showGoalForm ? 'Cancel' : '+ Create New Goal'}
                  </button>
                </div>

                {!showGoalForm ? (
                  <>
                    <select
                      id="dr-goal"
                      name="goalId"
                      value={formData.goalId}
                      onChange={handleInputChange}
                      className={`field-select ${errors.goalId ? 'field-error' : ''}`}
                    >
                      <option value="" disabled>Select goal</option>
                      {goals.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({Math.round((g.currentAmount / g.targetAmount) * 100)}% complete)
                        </option>
                      ))}
                    </select>
                    {errors.goalId && <p className="field-error-msg">{errors.goalId}</p>}
                  </>
                ) : (
                  <div className="space-y-3 pt-3" style={{ borderTop: '1px solid var(--surface-divider)' }}>
                    <input
                      type="text"
                      name="name"
                      placeholder="Goal Name (e.g. Europe Trip)"
                      value={goalData.name}
                      onChange={handleGoalInputChange}
                      className={`field-input ${goalErrors.name ? 'field-error' : ''}`}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        name="targetAmount"
                        placeholder="Target Amount"
                        value={goalData.targetAmount}
                        onChange={handleGoalInputChange}
                        className={`field-input ${goalErrors.targetAmount ? 'field-error' : ''}`}
                      />
                      <input
                        type="date"
                        name="targetDate"
                        value={goalData.targetDate}
                        onChange={handleGoalInputChange}
                        className={`field-input ${goalErrors.targetDate ? 'field-error' : ''}`}
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <select
                        name="priority"
                        value={goalData.priority}
                        onChange={handleGoalInputChange}
                        className="field-select text-xs py-2"
                        style={{ width: 'auto', minWidth: '150px' }}
                      >
                        <option value="high">High Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="low">Low Priority</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleCreateGoal}
                        className="btn btn-primary text-xs py-2"
                      >
                        Create Goal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Category */}
            {txType !== 'contribution' && (
              <div>
                <label htmlFor="dr-category" className="field-label">Category</label>
                <select
                  id="dr-category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="field-select"
                >
                  {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Date */}
            <div>
              <label htmlFor="dr-date" className="field-label">Date</label>
              <input
                id="dr-date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleInputChange}
                className="field-input"
              />
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="dr-notes" className="field-label">Notes (Optional)</label>
              <textarea
                id="dr-notes"
                name="notes"
                placeholder="Optional notes or description..."
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                className="field-textarea"
                style={{ resize: 'none' }}
              />
            </div>

            {/* Submit Actions */}
            <div className="flex gap-3 pt-4" style={{ borderTop: '1px solid var(--surface-divider)' }}>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn flex-1 text-white font-semibold"
                style={{
                  background: activeType.color,
                  boxShadow: `0 4px 16px ${activeType.activeBg}`,
                }}
              >
                Save Transaction
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
