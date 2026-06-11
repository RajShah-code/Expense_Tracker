import { useContext, useState, useMemo } from 'react';
import { FiPlusCircle, FiTrash2, FiCheck, FiX, FiChevronDown } from 'react-icons/fi';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ExpenseContext } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/currencyFormatter';
import SectionHeader from '../components/Shared/SectionHeader';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Bonus', 'Rental Income'];
const COLORS = ['#10b981', '#3b82f6', '#a855f7', '#f59e0b', '#14b8a6'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="px-3 py-2 rounded-xl text-xs font-bold shadow-lg" style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}>
        <p>{data.name}</p>
        <p style={{ color: data.color }}>{formatCurrency(data.value)}</p>
      </div>
    );
  }
  return null;
};

/**
 * Income - Income Management Module.
 */
export default function Income() {
  const { transactions, accounts, addTransaction, deleteTransaction } = useContext(ExpenseContext);

  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const [formData, setFormData] = useState({
    title: '', amount: '', category: INCOME_CATEGORIES[0], accountId: accounts[0]?.id || '', date: getTodayString(),
  });
  const [errors, setErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const incomes = useMemo(() => transactions.filter((t) => t.type === 'income'), [transactions]);

  const pieData = useMemo(() => {
    const cats = {};
    incomes.forEach((t) => { cats[t.category] = (cats[t.category] || 0) + Number(t.amount); });
    return Object.entries(cats).map(([name, value], idx) => ({ name, value, color: COLORS[idx % COLORS.length] }));
  }, [incomes]);

  const totalIncome = useMemo(() => incomes.reduce((sum, i) => sum + Number(i.amount), 0), [incomes]);

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.amount || Number(formData.amount) <= 0) errs.amount = 'Amount must be positive';
    if (!formData.accountId) errs.accountId = 'Account is required';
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
    addTransaction({ title: formData.title.trim(), amount: Number(formData.amount), type: 'income', category: formData.category, accountId: formData.accountId, date: formData.date });
    setFormData({ title: '', amount: '', category: INCOME_CATEGORIES[0], accountId: accounts[0]?.id || '', date: getTodayString() });
    setErrors({});
  };



  return (
    <div className="space-y-5 animate-fade-in-up">

      <SectionHeader title="Income" description="Track all income streams, allocations, and source distributions." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* Form */}
        <div className="glass-panel p-6">
          <span className="section-label block mb-5">Log Income Source</span>
          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label htmlFor="inc-title" className="field-label">Title / Source</label>
              <input id="inc-title" name="title" type="text" placeholder="e.g. Monthly Salary" value={formData.title} onChange={handleInputChange} className={`field-input ${errors.title ? 'field-error' : ''}`} />
              {errors.title && <p className="field-error-msg">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="inc-amount" className="field-label">Amount (INR)</label>
              <input id="inc-amount" name="amount" type="number" placeholder="0" value={formData.amount} onChange={handleInputChange} className={`field-input ${errors.amount ? 'field-error' : ''}`} />
              {errors.amount && <p className="field-error-msg">{errors.amount}</p>}
            </div>

            <div>
              <label htmlFor="inc-account" className="field-label">Deposit To Account</label>
              <div className="relative">
                <select id="inc-account" name="accountId" value={formData.accountId} onChange={handleInputChange} className={`field-select ${errors.accountId ? 'field-error' : ''}`}>
                  <option value="" disabled>Select account</option>
                  {accounts.filter((a) => !a.hidden).map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.name} (₹{acc.balance.toLocaleString('en-IN')})</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
              {errors.accountId && <p className="field-error-msg">{errors.accountId}</p>}
            </div>

            <div>
              <label htmlFor="inc-category" className="field-label">Category</label>
              <div className="relative">
                <select id="inc-category" name="category" value={formData.category} onChange={handleInputChange} className="field-select">
                  {INCOME_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label htmlFor="inc-date" className="field-label">Date</label>
              <input id="inc-date" name="date" type="date" value={formData.date} onChange={handleInputChange} className="field-input" />
            </div>

            <button type="submit" className="btn w-full mt-2" style={{ background: 'var(--brand-primary)', color: '#fff', boxShadow: 'var(--shadow-brand)' }}>
              <FiPlusCircle className="w-4 h-4" />
              <span>Add Income</span>
            </button>
          </form>
        </div>

        {/* Right: Chart + List */}
        <div className="lg:col-span-2 space-y-5">

          {/* Income Pie Chart */}
          <div className="glass-panel p-6">
            <span className="section-label block mb-4">Income Allocation</span>
            {totalIncome === 0 ? (
              <p className="text-xs text-center py-12 font-medium" style={{ color: 'var(--text-muted)' }}>No income data recorded yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 items-center">
                <div className="h-[200px] sm:col-span-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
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
                    const percent = ((item.value / totalIncome) * 100).toFixed(0);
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

          {/* Income List */}
          <div className="glass-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="section-label">Income Records</span>
              <span className="badge badge-emerald">{incomes.length} Entries</span>
            </div>

            {incomes.length === 0 ? (
              <p className="text-xs text-center py-6 font-medium" style={{ color: 'var(--text-muted)' }}>
                No income transactions. Add one to populate the ledger.
              </p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {incomes.map((tx) => {
                  const account = accounts.find((a) => a.id === tx.accountId);
                  const isDeleting = confirmDeleteId === tx.id;
                  return (
                    <div
                      key={tx.id}
                      className="p-3 rounded-xl flex items-center justify-between gap-4 group"
                      style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-divider)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>{tx.title}</div>
                        <div className="flex items-center gap-2 text-[10px] mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                          <span className="font-bold uppercase" style={{ color: 'var(--brand-primary)' }}>{tx.category}</span>
                          <span>•</span>
                          <span>{account ? account.name : 'Unknown'}</span>
                          <span>•</span>
                          <span>{tx.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-extrabold" style={{ color: 'var(--color-income)' }}>
                          + {formatCurrency(tx.amount)}
                        </span>
                        {isDeleting ? (
                          <div className="flex gap-1">
                            <button onClick={() => { deleteTransaction(tx.id); setConfirmDeleteId(null); }} className="p-0.5 rounded text-white cursor-pointer" style={{ background: '#f43f5e' }} aria-label="Confirm delete">
                              <FiCheck className="w-2.5 h-2.5" />
                            </button>
                            <button onClick={() => setConfirmDeleteId(null)} className="btn-ghost p-0.5 rounded" aria-label="Cancel">
                              <FiX className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmDeleteId(tx.id)} className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer btn-ghost" aria-label="Delete">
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
  );
}
