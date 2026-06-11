import { useState, useContext } from 'react';
import { FiPlusCircle, FiCheckCircle } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Bonus'];
const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Rent',
  'Entertainment',
  'Shopping',
  'Utilities',
  'Health',
  'Education',
];

/**
 * TransactionForm - Handles input validations and addition of transactions.
 */
export default function TransactionForm() {
  const { addTransaction } = useContext(ExpenseContext);

  const getTodayString = () => {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: EXPENSE_CATEGORIES[0],
    date: getTodayString(),
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);



  const validate = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    const amt = Number(formData.amount);
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(amt) || amt <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'type') {
        updated.category = value === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0];
      }
      return updated;
    });
    
    // Clear validation error on type
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitted(true);

    if (!validate()) return;

    try {
      await addTransaction({
        title: formData.title.trim(),
        amount: Number(formData.amount),
        type: formData.type,
        category: formData.category,
        date: formData.date,
      });

      // Show temporary success feedback
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);

      // Reset Form
      setFormData({
        title: '',
        amount: '',
        type: 'expense',
        category: EXPENSE_CATEGORIES[0],
        date: getTodayString(),
      });
      setIsSubmitted(false);
      setErrors({});
    } catch (err) {
      console.error('Failed to add transaction', err);
    }
  };

  const activeCategories = formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xs p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/60 shadow-xs">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5 tracking-tight">
        Add New Transaction
      </h3>

      {success && (
        <div className="flex items-center gap-2 px-3 py-2.5 mb-4 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20 transition-all duration-300">
          <FiCheckCircle className="w-4 h-4 shrink-0" />
          <span>Transaction added successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type selector (Income/Expense Tabs) */}
        <div>
          <label className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
            <button
              type="button"
              onClick={() => handleInputChange({ target: { name: 'type', value: 'expense' } })}
              className={`py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                formData.type === 'expense'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleInputChange({ target: { name: 'type', value: 'income' } })}
              className={`py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                formData.type === 'income'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Income
            </button>
          </div>
        </div>

        {/* Title Input */}
        <div>
          <label htmlFor="tx-title" className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
            Title / Payee
          </label>
          <input
            id="tx-title"
            name="title"
            type="text"
            placeholder="e.g. Groceries or Salary"
            value={formData.title}
            onChange={handleInputChange}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "tx-title-error" : undefined}
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
              errors.title
                ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-500/20 focus:border-rose-500'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          />
          {errors.title && (
            <p id="tx-title-error" className="text-xs text-rose-500 mt-1 font-medium">
              {errors.title}
            </p>
          )}
        </div>

        {/* Amount Input */}
        <div>
          <label htmlFor="tx-amount" className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
            Amount (INR)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-medium">
              ₹
            </span>
            <input
              id="tx-amount"
              name="amount"
              type="number"
              min="0.01"
              step="any"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleInputChange}
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? "tx-amount-error" : undefined}
              className={`w-full pl-8 pr-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                errors.amount
                  ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-500/20 focus:border-rose-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            />
          </div>
          {errors.amount && (
            <p id="tx-amount-error" className="text-xs text-rose-500 mt-1 font-medium">
              {errors.amount}
            </p>
          )}
        </div>

        {/* Grid for Category & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Category Selector */}
          <div>
            <label htmlFor="tx-category" className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
              Category
            </label>
            <select
              id="tx-category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
            >
              {activeCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date Input */}
          <div>
            <label htmlFor="tx-date" className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
              Date
            </label>
            <input
              id="tx-date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleInputChange}
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? "tx-date-error" : undefined}
              className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer ${
                errors.date
                  ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-500/20 focus:border-rose-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            {errors.date && (
              <p id="tx-date-error" className="text-xs text-rose-500 mt-1 font-medium">
                {errors.date}
              </p>
            )}
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={isSubmitted && Object.keys(errors).length > 0}
          className="w-full flex items-center justify-center gap-2 mt-4 px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-sm hover:bg-emerald-600 dark:hover:bg-emerald-500 hover:text-white dark:hover:text-white transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:scale-102 active:scale-98 shadow-sm"
        >
          <FiPlusCircle className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>
      </form>
    </div>
  );
}
