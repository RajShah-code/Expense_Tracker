/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiMe, apiLogin, apiSignup, apiLogout } from '../services/api';

// ─── Context ───────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ─── Provider ──────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // true until first session check completes

    // On mount: silently restore session if the cookie is still valid
    useEffect(() => {
        apiMe()
            .then(({ user: sessionUser }) => setUser(sessionUser))
            .catch(() => setUser(null))
            .finally(() => setIsLoading(false));
    }, []);

    /**
     * Logs in with username + password.
     * Returns the user object on success, throws on failure.
     */
    const login = useCallback(async (username, password) => {
        const { user: loggedInUser } = await apiLogin(username, password);
        setUser(loggedInUser);
        return loggedInUser;
    }, []);

    /**
     * Registers a new user (auto-logs in on success).
     * Returns the user object on success, throws on failure.
     */
    const signup = useCallback(async (username, email, password) => {
        const { user: createdUser } = await apiSignup(username, email, password);
        setUser(createdUser);
        return createdUser;
    }, []);

    /**
     * Logs out: destroys session on the server and clears local state.
     */
    const logout = useCallback(async () => {
        try {
            await apiLogout();
        } catch {
            // Even if the server call fails, clear local state
        } finally {
            setUser(null);
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// ─── Hook ──────────────────────────────────────────────────────────────────
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within an <AuthProvider>.');
    }
    return ctx;
}
