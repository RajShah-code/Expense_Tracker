/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTheme } from '../hooks/useTheme';
import { filterTransactionsByDate, DATE_FILTER_RANGES } from '../utils/dateFilters';
import {
    apiGetExpenses,
    apiAddExpense,
    apiUpdateExpense,
    apiDeleteExpense,
    apiGetIncome,
    apiAddIncome,
    apiUpdateIncome,
    apiDeleteIncome,
    apiGetAccounts,
    apiAddAccount,
    apiUpdateAccount,
    apiDeleteAccount,
    apiTransferFunds,
    apiGetGoals,
    apiAddGoal,
    apiUpdateGoal,
    apiDeleteGoal,
} from '../services/api';

// ─── Context ───────────────────────────────────────────────────────────────
export const ExpenseContext = createContext();

// ─── Helper: normalise a DB document to frontend shape ─────────────────────
// MongoDB uses _id; the frontend uses id. Account ref is stored as ObjectId.
function normaliseExpense(doc) {
    return {
        ...doc,
        id: doc._id,
        accountId: doc.account?._id || doc.account || '',
        date: doc.date ? doc.date.split('T')[0] : '',
        type: doc.type || 'expense',
    };
}

function normaliseIncome(doc) {
    return {
        ...doc,
        id: doc._id,
        accountId: doc.account?._id || doc.account || '',
        date: doc.date ? doc.date.split('T')[0] : '',
        type: 'income',
    };
}

function normaliseAccount(doc) {
    return {
        ...doc,
        id: doc._id,
    };
}

function normaliseGoal(doc) {
    return {
        ...doc,
        id: doc._id,
        targetDate: doc.targetDate ? doc.targetDate.split('T')[0] : '',
    };
}

// ─── Provider ──────────────────────────────────────────────────────────────
export const ExpenseProvider = ({ children }) => {
    // ── Server-backed state ──────────────────────────────────────────────
    const [expenses, setExpenses] = useState([]);
    const [incomes, setIncomes] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [goals, setGoals] = useState([]);
    const [dataLoading, setDataLoading] = useState(true);

    // ── Client-only preferences (stay in localStorage) ──────────────────
    const [budgetCap, setBudgetCap] = useLocalStorage('finance_tracker_budget_cap', 50000);

    // ── Theme ────────────────────────────────────────────────────────────
    const { theme, toggleTheme } = useTheme();

    // ── Filter / Sort UI state ───────────────────────────────────────────
    const [filters, setFilters] = useState({
        search: '',
        category: 'all',
        dateRange: DATE_FILTER_RANGES.ALL_TIME,
    });

    const [sorting, setSorting] = useState({
        field: 'date',
        order: 'desc',
    });

    // ── Toast system ─────────────────────────────────────────────────────
    const [toasts, setToasts] = useState([]);
    const addToast = useCallback((message, type = 'success') => {
        const id = `${Date.now()}_${Math.random()}`;
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    }, []);
    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    // ─── Initial data load ────────────────────────────────────────────────
    useEffect(() => {
        async function loadAllData() {
            try {
                setDataLoading(true);
                const [expData, incData, accData, goalData] = await Promise.all([
                    apiGetExpenses(),
                    apiGetIncome(),
                    apiGetAccounts(),
                    apiGetGoals(),
                ]);
                setExpenses(expData.map(normaliseExpense));
                setIncomes(incData.map(normaliseIncome));
                setAccounts(accData.map(normaliseAccount));
                setGoals(goalData.map(normaliseGoal));
            } catch (err) {
                console.error('Failed to load data:', err);
                addToast('Failed to load your data. Please refresh.', 'error');
            } finally {
                setDataLoading(false);
            }
        }
        loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ─── Combined transactions view (expenses + incomes merged) ───────────
    // The dashboard and transactions page expect a flat `transactions` array
    // that contains both expense and income records.
    const transactions = useMemo(() => {
        return [...expenses, ...incomes].sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [expenses, incomes]);

    // ─── Filtered + sorted transactions ───────────────────────────────────
    const filteredTransactions = useMemo(() => {
        let result = [...transactions];

        if (filters.search.trim()) {
            const q = filters.search.toLowerCase().trim();
            result = result.filter(t => t.title?.toLowerCase().includes(q));
        }
        if (filters.category !== 'all') {
            result = result.filter(t => t.category?.toLowerCase() === filters.category.toLowerCase());
        }

        result = filterTransactionsByDate(result, filters.dateRange);

        result.sort((a, b) => {
            let valA = a[sorting.field];
            let valB = b[sorting.field];
            if (sorting.field === 'date') {
                valA = new Date(valA).getTime();
                valB = new Date(valB).getTime();
            } else if (sorting.field === 'amount') {
                valA = Number(valA);
                valB = Number(valB);
            }
            return sorting.order === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
        });

        return result;
    }, [transactions, filters, sorting]);

    // =========================================================================
    // TRANSACTION CRUD
    // =========================================================================

    /**
     * Adds an expense or income transaction.
     * type: 'expense' | 'income'
     */
    const addTransaction = useCallback(async (transaction) => {
        const { type = 'expense', title, amount, category, accountId, date, notes, goalId } = transaction;

        const resolvedAccountId = accountId || (accounts.length > 0 ? accounts[0].id : null);
        if (!resolvedAccountId) {
            addToast('Please create an account first.', 'error');
            return { error: 'NO_ACCOUNT' };
        }

        // ── Client-side budget guard (expense only) ────────────────────────
        if (type === 'expense' && !goalId && budgetCap > 0) {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const currentMonthSpend = expenses
                .filter(e => !e.goalId && new Date(e.date) >= startOfMonth)
                .reduce((sum, e) => sum + Number(e.amount), 0);

            if (currentMonthSpend + Number(amount) > budgetCap) {
                const remaining = Math.max(0, budgetCap - currentMonthSpend);
                addToast(
                    `Budget cap exceeded! Remaining: ₹${remaining.toLocaleString('en-IN')} of ₹${budgetCap.toLocaleString('en-IN')}`,
                    'error'
                );
                return { error: 'BUDGET_EXCEEDED' };
            }
        }

        try {
            const payload = { title, amount: Number(amount), category, account: resolvedAccountId, date, notes, goalId, type };

            let newRecord;
            if (type === 'income') {
                const created = await apiAddIncome(payload);
                newRecord = normaliseIncome(created);
                setIncomes(prev => [newRecord, ...prev]);
                // Optimistically update account balance
                setAccounts(prev => prev.map(a =>
                    a.id === resolvedAccountId ? { ...a, balance: Number(a.balance) + Number(amount) } : a
                ));
                addToast(`Income of ₹${Number(amount).toLocaleString('en-IN')} added`, 'success');
            } else {
                const created = await apiAddExpense(payload);
                newRecord = normaliseExpense(created);
                setExpenses(prev => [newRecord, ...prev]);
                // Optimistically update account balance
                setAccounts(prev => prev.map(a =>
                    a.id === resolvedAccountId ? { ...a, balance: Number(a.balance) - Number(amount) } : a
                ));
                // Update goal if this is a contribution
                if (goalId) {
                    setGoals(prev => prev.map(g =>
                        g.id === goalId ? { ...g, currentAmount: Number(g.currentAmount) + Number(amount) } : g
                    ));
                    addToast(`₹${Number(amount).toLocaleString('en-IN')} allocated to goal`, 'success');
                } else {
                    addToast(`Expense of ₹${Number(amount).toLocaleString('en-IN')} logged`, 'warning');
                }
            }

            return newRecord;
        } catch (err) {
            addToast(err.message || 'Failed to add transaction.', 'error');
            return { error: err.message };
        }
    }, [expenses, budgetCap, addToast, accounts]);

    /**
     * Deletes a transaction (expense or income).
     */
    const deleteTransaction = useCallback(async (id) => {
        const tx = transactions.find(t => t.id === id);
        if (!tx) return;

        try {
            if (tx.type === 'income') {
                await apiDeleteIncome(id);
                setIncomes(prev => prev.filter(t => t.id !== id));
                setAccounts(prev => prev.map(a =>
                    a.id === tx.accountId ? { ...a, balance: Number(a.balance) - Number(tx.amount) } : a
                ));
            } else {
                await apiDeleteExpense(id);
                setExpenses(prev => prev.filter(t => t.id !== id));
                setAccounts(prev => prev.map(a =>
                    a.id === tx.accountId ? { ...a, balance: Number(a.balance) + Number(tx.amount) } : a
                ));
                if (tx.goalId) {
                    setGoals(prev => prev.map(g =>
                        g.id === tx.goalId
                            ? { ...g, currentAmount: Math.max(0, Number(g.currentAmount) - Number(tx.amount)) }
                            : g
                    ));
                }
            }
            addToast('Transaction deleted', 'info');
        } catch (err) {
            addToast(err.message || 'Failed to delete transaction.', 'error');
        }
    }, [transactions, addToast]);

    /**
     * Updates a transaction (re-fetches all data to keep state consistent).
     */
    const updateTransaction = useCallback(async (id, updatedFields) => {
        const tx = transactions.find(t => t.id === id);
        if (!tx) return;

        try {
            const payload = { ...updatedFields };
            if (payload.accountId) {
                payload.account = payload.accountId;
                delete payload.accountId;
            }

            if (tx.type === 'income') {
                const updated = await apiUpdateIncome(id, payload);
                const normalised = normaliseIncome(updated);
                setIncomes(prev => prev.map(t => t.id === id ? normalised : t));
            } else {
                const updated = await apiUpdateExpense(id, payload);
                const normalised = normaliseExpense(updated);
                setExpenses(prev => prev.map(t => t.id === id ? normalised : t));
            }
            // Refresh accounts to get accurate balances after the update
            const freshAccounts = await apiGetAccounts();
            setAccounts(freshAccounts.map(normaliseAccount));
            addToast('Transaction updated', 'success');
        } catch (err) {
            addToast(err.message || 'Failed to update transaction.', 'error');
        }
    }, [transactions, addToast]);

    // =========================================================================
    // ACCOUNTS CRUD
    // =========================================================================

    const addAccount = useCallback(async (account) => {
        try {
            const created = await apiAddAccount(account);
            const normalised = normaliseAccount(created);
            setAccounts(prev => [...prev, normalised]);
            addToast(`Account "${normalised.name}" created`, 'success');
            return normalised;
        } catch (err) {
            addToast(err.message || 'Failed to create account.', 'error');
        }
    }, [addToast]);

    const updateAccount = useCallback(async (id, updatedFields) => {
        try {
            const updated = await apiUpdateAccount(id, updatedFields);
            const normalised = normaliseAccount(updated);
            setAccounts(prev => prev.map(a => a.id === id ? normalised : a));
        } catch (err) {
            addToast(err.message || 'Failed to update account.', 'error');
        }
    }, [addToast]);

    const deleteAccount = useCallback(async (id) => {
        const account = accounts.find(a => a.id === id);
        if (!account || account.isDeletable === false) return;

        try {
            await apiDeleteAccount(id);
            setAccounts(prev => prev.filter(a => a.id !== id));
            // Remove related transactions from local state
            setExpenses(prev => prev.filter(t => t.accountId !== id));
            setIncomes(prev => prev.filter(t => t.accountId !== id));
            addToast('Account and its transactions removed', 'info');
        } catch (err) {
            addToast(err.message || 'Failed to delete account.', 'error');
        }
    }, [accounts, addToast]);

    const transferFunds = useCallback(async (fromId, toId, amount) => {
        const amt = Number(amount);
        if (isNaN(amt) || amt <= 0) return;

        try {
            const { fromAccount, toAccount } = await apiTransferFunds(fromId, toId, amt);
            // Update both accounts with fresh data from server
            setAccounts(prev => prev.map(a => {
                if (a.id === fromId) return normaliseAccount(fromAccount);
                if (a.id === toId) return normaliseAccount(toAccount);
                return a;
            }));
            addToast(`₹${amt.toLocaleString('en-IN')} transferred successfully`, 'success');
        } catch (err) {
            addToast(err.message || 'Transfer failed.', 'error');
        }
    }, [addToast]);

    // =========================================================================
    // GOALS CRUD
    // =========================================================================

    const addGoal = useCallback(async (goal) => {
        try {
            const created = await apiAddGoal(goal);
            const normalised = normaliseGoal(created);
            setGoals(prev => [...prev, normalised]);
            addToast(`Goal "${normalised.name}" established`, 'success');
            return normalised;
        } catch (err) {
            addToast(err.message || 'Failed to create goal.', 'error');
        }
    }, [addToast]);

    const updateGoal = useCallback(async (id, updatedFields) => {
        try {
            const updated = await apiUpdateGoal(id, updatedFields);
            const normalised = normaliseGoal(updated);
            setGoals(prev => prev.map(g => g.id === id ? normalised : g));
        } catch (err) {
            addToast(err.message || 'Failed to update goal.', 'error');
        }
    }, [addToast]);

    const deleteGoal = useCallback(async (id) => {
        try {
            await apiDeleteGoal(id);
            setGoals(prev => prev.filter(g => g.id !== id));
            addToast('Goal deleted', 'info');
        } catch (err) {
            addToast(err.message || 'Failed to delete goal.', 'error');
        }
    }, [addToast]);

    const contributeToGoal = useCallback(async (goalId, accountId, amount) => {
        const amt = Number(amount);
        const goal = goals.find(g => g.id === goalId);
        if (!goal) return;

        await addTransaction({
            title: `Goal Allocation: ${goal.name}`,
            amount: amt,
            type: 'expense',
            category: 'Savings',
            accountId,
            goalId,
            date: new Date().toISOString().split('T')[0],
            notes: `Contribution to goal: ${goal.name}`,
        });
    }, [goals, addTransaction]);

    // =========================================================================
    // OTHER
    // =========================================================================

    const updateBudgetCap = useCallback(async (amount) => {
        setBudgetCap(Number(amount));
        addToast(`Monthly budget set to ₹${Number(amount).toLocaleString('en-IN')}`, 'info');
    }, [setBudgetCap, addToast]);

    const resetAllData = useCallback(async () => {
        setBudgetCap(50000);
        setFilters({ search: '', category: 'all', dateRange: DATE_FILTER_RANGES.ALL_TIME });
        setSorting({ field: 'date', order: 'desc' });
        addToast('Local preferences cleared.', 'info');
    }, [setBudgetCap, addToast]);

    // ── Sorted accounts: non-deletable (Cash) always first ───────────────
    const sortedAccounts = useMemo(() =>
        [...accounts].sort((a, b) => {
            if (a.isDeletable === false && b.isDeletable !== false) return -1;
            if (b.isDeletable === false && a.isDeletable !== false) return 1;
            return 0;
        }),
    [accounts]);

    return (
        <ExpenseContext.Provider
            value={{
                // Data
                transactions,
                filteredTransactions,
                accounts: sortedAccounts,
                goals,
                budgetCap,
                dataLoading,
                // Theme
                theme,
                toggleTheme,
                // Filters
                filters,
                setFilters,
                sorting,
                setSorting,
                // Toasts
                toasts,
                addToast,
                removeToast,
                // Transaction CRUD
                addTransaction,
                deleteTransaction,
                updateTransaction,
                // Account CRUD
                addAccount,
                updateAccount,
                deleteAccount,
                transferFunds,
                // Goal CRUD
                addGoal,
                updateGoal,
                deleteGoal,
                contributeToGoal,
                // Settings
                updateBudgetCap,
                resetAllData,
            }}
        >
            {children}

            {/* Toast Portal */}
            <div className="fixed bottom-5 right-5 z-55 space-y-2 pointer-events-none">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`p-4 rounded-xl shadow-lg border text-sm font-semibold flex items-center justify-between gap-6 pointer-events-auto min-w-[280px] max-w-[400px] animate-slide-in transition-all duration-300 ${
                            toast.type === 'success'
                                ? 'bg-emerald-500 text-white border-emerald-600'
                                : toast.type === 'warning'
                                ? 'bg-amber-500 text-white border-amber-600'
                                : toast.type === 'error'
                                ? 'bg-rose-500 text-white border-rose-600'
                                : 'bg-slate-900 text-white border-slate-950 dark:bg-slate-800 dark:border-slate-700'
                        }`}
                    >
                        <span>{toast.message}</span>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="text-white/80 hover:text-white transition-colors cursor-pointer"
                            aria-label="Dismiss notification"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </ExpenseContext.Provider>
    );
};
