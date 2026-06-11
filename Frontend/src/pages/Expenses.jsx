import { useContext, useState, useMemo } from 'react';
import { FiPlusCircle, FiTrash2, FiCheck, FiX, FiChevronDown } from 'react-icons/fi';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import FilterAndSortBar from '../components/Transactions/FilterAndSortBar';
import SectionHeader from '../components/Shared/SectionHeader';

const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Rent', 'Entertainment', 'Shopping', 'Utilities', 'Health', 'Education'];

const CATEGORY_COLORS = [
  '#f43f5e', // Rose
  '#3b82f6', // Blue
  '#f97316', // Orange
  '#a855f7', // Purple
  '#f59e0b', // Amber
  '#14b8a6', // Teal
  '#10b981', // Emerald
  '#6366f1', // Indigo
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div
        className="px-3 py-2 rounded-xl text-xs font-bold shadow-lg"
        style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
      >
        <p>{data.name}</p>
        <p style={{ color: data.color }}>{formatCurrency(data.value)}</p>
      </div>
    );
  }
  return null;
};

/**
 * Expenses - Expense management with category chart and records.
 */
export default function Expenses() {
  const { transactions, accounts, addTransaction, deleteTransaction, budgetCap } = useContext(ExpenseContext);

  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: EXPENSE_CATEGORIES[0],
    accountId: accounts[0]?.id || '',
    date: getTodayString(),
  });
  const [errors, setErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const expenses = useMemo(() => transactions.filter((t) => t.type === 'expense'), [transactions]);

  // Pie chart data: aggregate by category
  const pieData = useMemo(() => {
    const cats = {};
    expenses.forEach((t) => { cats[t.category] = (cats[t.category] || 0) + Number(t.amount); });
    return Object.entries(cats).map(([name, value], idx) => ({
      name,
      value,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));
  }, [expenses]);

  const totalExpense = useMemo(() => expenses.reduce((sum, e) => sum + Number(e.amount), 0), [expenses]);

  // Current month total spending (for budget check)
  const currentMonthSpend = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return expenses
      .filter((t) => new Date(t.date) >= startOfMonth)
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [expenses]);

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.amount || Number(formData.amount) <= 0) errs.amount = 'Amount must be positive';
    if (!formData.accountId) errs.accountId = 'Account is required';

    const amt = Number(formData.amount);
    const selectedAccount = accounts.find((a) => a.id === formData.accountId);

    // Budget cap check
    if (budgetCap > 0 && amt > 0) {
      const expenseDate = new Date(formData.date);
      const now = new Date();
      const isCurrentMonth =
        expenseDate.getFullYear() === now.getFullYear() &&
        expenseDate.getMonth() === now.getMonth();
      if (isCurrentMonth && currentMonthSpend + amt > budgetCap) {
        errs.amount = `Exceeds monthly budget cap of ${formatCurrency(budgetCap)}. Used: ${formatCurrency(currentMonthSpend)}, Remaining: ${formatCurrency(Math.max(0, budgetCap - currentMonthSpend))}`;
      }
    }

    // Account balance check
    if (selectedAccount && amt > 0 && Number(selectedAccount.balance) < amt) {
      errs.accountId = `Insufficient balance in "${selectedAccount.name}". Available: ${formatCurrency(selectedAccount.balance)}`;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    addTransaction({
      title: formData.title.trim(),
      amount: Number(formData.amount),
      type: 'expense',
      category: formData.category,
      accountId: formData.accountId,
      date: formData.date,
    });
    setFormData({
      title: '',
      amount: '',
      category: EXPENSE_CATEGORIES[0],
      accountId: accounts[0]?.id || '',
      date: getTodayString(),
    });
    setErrors({});
  };



  // Budget usage display
  const budgetUsedPercent = budgetCap > 0 ? Math.min((currentMonthSpend / budgetCap) * 100, 100) : 0;
  const budgetOverLimit = budgetCap > 0 && currentMonthSpend > budgetCap;

  return (
    <div className="space-y-5 animate-fade-in-up">

      <SectionHeader title="Expenses" description="Track, categorize, and analyze your spending patterns." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* Add Expense Form */}
        <div className="glass-panel p-6">
          <span className="section-label block mb-5">Log New Expense</span>

          {/* Budget indicator */}
          {budgetCap > 0 && (
            <div className="mb-5 p-3.5 rounded-xl space-y-2" style={{
              background: budgetOverLimit ? 'rgba(244,63,94,0.06)' : 'rgba(16,185,129,0.05)',
              border: `1px solid ${budgetOverLimit ? 'rgba(244,63,94,0.20)' : 'rgba(16,185,129,0.15)'}`,
            }}>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Monthly Budget
                </span>
                <span className="text-[11px] font-bold" style={{ color: budgetOverLimit ? '#f43f5e' : 'var(--brand-primary)' }}>
                  {formatCurrency(currentMonthSpend)} / {formatCurrency(budgetCap)}
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-sunken)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${budgetUsedPercent}%`,
                    background: budgetOverLimit ? '#f43f5e' : budgetUsedPercent > 80 ? '#f59e0b' : 'var(--brand-primary)',
                  }}
                />
              </div>
              {budgetOverLimit && (
                <p className="text-[10px] font-semibold" style={{ color: '#f43f5e' }}>
                  ⚠ Budget exceeded by {formatCurrency(currentMonthSpend - budgetCap)}
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label htmlFor="exp-title" className="field-label">Title / Payee</label>
              <input
                id="exp-title"
                name="title"
                type="text"
                placeholder="e.g. Groceries"
                value={formData.title}
                onChange={handleInputChange}
                className={`field-input ${errors.title ? 'field-error' : ''}`}
              />
              {errors.title && <p className="field-error-msg">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="exp-amount" className="field-label">Amount (INR)</label>
              <input
                id="exp-amount"
                name="amount"
                type="number"
                placeholder="0"
                value={formData.amount}
                onChange={handleInputChange}
                className={`field-input ${errors.amount ? 'field-error' : ''}`}
              />
              {errors.amount && <p className="field-error-msg">{errors.amount}</p>}
            </div>

            <div>
              <label htmlFor="exp-account" className="field-label">Pay From Account</label>
              <div className="relative">
                <select
                  id="exp-account"
                  name="accountId"
                  value={formData.accountId}
                  onChange={handleInputChange}
                  className={`field-select ${errors.accountId ? 'field-error' : ''}`}
                >
                  <option value="" disabled>Select account</option>
                  {accounts.filter((a) => !a.hidden).map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (₹{Number(acc.balance).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
              {errors.accountId && <p className="field-error-msg">{errors.accountId}</p>}
            </div>

            <div>
              <label htmlFor="exp-category" className="field-label">Category</label>
              <div className="relative">
                <select
                  id="exp-category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="field-select"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label htmlFor="exp-date" className="field-label">Date</label>
              <input
                id="exp-date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleInputChange}
                className="field-input"
              />
            </div>

            <button type="submit" className="btn btn-primary w-full mt-2" style={{ background: '#f43f5e', boxShadow: '0 4px 20px rgba(244,63,94,0.25)' }}>
              <FiPlusCircle className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </form>
        </div>

        {/* Right: Chart + Records */}
        <div className="lg:col-span-2 space-y-5">

          {/* Expense Pie Chart */}
          <div className="glass-panel p-6">
            <span className="section-label block mb-4">Expense Distribution</span>
            {totalExpense === 0 ? (
              <p className="text-xs text-center py-12 font-medium" style={{ color: 'var(--text-muted)' }}>
                No expense data recorded yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 items-center">
                <div className="h-[200px] sm:col-span-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 sm:col-span-2">
                  {pieData.map((item) => {
                    const percent = ((item.value / totalExpense) * 100).toFixed(0);
                    return (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                          <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                        </div>
                        <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                          {percent}% ({formatCurrency(item.value)})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Expense Records */}
          <div className="space-y-3">
            <FilterAndSortBar />
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="section-label">Expense Records</span>
                <span className="badge badge-rose">{expenses.length} Entries</span>
              </div>

              {expenses.length === 0 ? (
                <p className="text-xs text-center py-6 font-medium" style={{ color: 'var(--text-muted)' }}>
                  No expense transactions. Add one to populate the ledger.
                </p>
              ) : (
                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {expenses.map((tx) => {
                    const account = accounts.find((a) => a.id === tx.accountId);
                    const isDeleting = confirmDeleteId === tx.id;
                    return (
                      <div
                        key={tx.id}
                        className="p-3 rounded-xl flex items-center justify-between gap-4 group"
                        style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-divider)' }}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                            {tx.title}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                            <span className="font-bold uppercase" style={{ color: '#f43f5e' }}>{tx.category}</span>
                            <span>•</span>
                            <span>{account ? account.name : 'Unknown'}</span>
                            <span>•</span>
                            <span>{tx.date}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-extrabold" style={{ color: 'var(--color-expense)' }}>
                            − {formatCurrency(tx.amount)}
                          </span>
                          {isDeleting ? (
                            <div className="flex gap-1">
                              <button
                                onClick={() => { deleteTransaction(tx.id); setConfirmDeleteId(null); }}
                                className="p-0.5 rounded text-white cursor-pointer"
                                style={{ background: '#f43f5e' }}
                                aria-label="Confirm delete"
                              >
                                <FiCheck className="w-2.5 h-2.5" />
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="btn-ghost p-0.5 rounded"
                                aria-label="Cancel"
                              >
                                <FiX className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(tx.id)}
                              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer btn-ghost"
                              aria-label="Delete expense"
                            >
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
