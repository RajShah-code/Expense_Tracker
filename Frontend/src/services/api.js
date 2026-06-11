/**
 * Centralized API service layer.
 * All requests go through the Vite dev proxy (/api → localhost:5000).
 * credentials: 'include' ensures session cookies are sent on every request.
 */

const BASE =
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api';

// ─── Core fetch wrapper ────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
    const response = await fetch(`${BASE}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const err = new Error(data.message || 'Request failed.');
        err.status = response.status;
        throw err;
    }

    return data;
}

// ─── AUTH ──────────────────────────────────────────────────────────────────
export const apiSignup = (email, password) =>
    apiFetch('/auth/register', { method: 'POST', body: { email, password } });

export const apiLogin = (email, password) =>
    apiFetch('/auth/login', { method: 'POST', body: { email, password } });

export const apiLogout = () =>
    apiFetch('/auth/logout', { method: 'POST' });

export const apiMe = () =>
    apiFetch('/auth/me');

// ─── EXPENSES ──────────────────────────────────────────────────────────────
export const apiGetExpenses = () =>
    apiFetch('/expenses');

export const apiAddExpense = (data) =>
    apiFetch('/expenses', { method: 'POST', body: data });

export const apiUpdateExpense = (id, data) =>
    apiFetch(`/expenses/${id}`, { method: 'PUT', body: data });

export const apiDeleteExpense = (id) =>
    apiFetch(`/expenses/${id}`, { method: 'DELETE' });

// ─── INCOME ────────────────────────────────────────────────────────────────
export const apiGetIncome = () =>
    apiFetch('/income');

export const apiAddIncome = (data) =>
    apiFetch('/income', { method: 'POST', body: data });

export const apiUpdateIncome = (id, data) =>
    apiFetch(`/income/${id}`, { method: 'PUT', body: data });

export const apiDeleteIncome = (id) =>
    apiFetch(`/income/${id}`, { method: 'DELETE' });

// ─── ACCOUNTS ──────────────────────────────────────────────────────────────
export const apiGetAccounts = () =>
    apiFetch('/accounts');

export const apiAddAccount = (data) =>
    apiFetch('/accounts', { method: 'POST', body: data });

export const apiUpdateAccount = (id, data) =>
    apiFetch(`/accounts/${id}`, { method: 'PUT', body: data });

export const apiDeleteAccount = (id) =>
    apiFetch(`/accounts/${id}`, { method: 'DELETE' });

export const apiTransferFunds = (fromAccountId, toAccountId, amount) =>
    apiFetch('/accounts/transfer', { method: 'POST', body: { fromAccountId, toAccountId, amount } });

// ─── GOALS ─────────────────────────────────────────────────────────────────
export const apiGetGoals = () =>
    apiFetch('/goals');

export const apiAddGoal = (data) =>
    apiFetch('/goals', { method: 'POST', body: data });

export const apiUpdateGoal = (id, data) =>
    apiFetch(`/goals/${id}`, { method: 'PUT', body: data });

export const apiDeleteGoal = (id) =>
    apiFetch(`/goals/${id}`, { method: 'DELETE' });
