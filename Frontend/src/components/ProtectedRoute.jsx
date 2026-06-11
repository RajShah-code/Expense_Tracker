
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute — wraps authenticated dashboard routes.
 *
 * • While the auth check is in-flight (isLoading=true): shows a full-screen spinner.
 * • If user is null after the check: redirects to /login.
 * • Otherwise: renders children.
 */
export default function ProtectedRoute({ children }) {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    background: 'var(--surface-bg)',
                    flexDirection: 'column',
                    gap: 16,
                }}
            >
                {/* Spinner ring */}
                <div
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        border: '3px solid var(--surface-border)',
                        borderTopColor: '#6c7aff',
                        animation: 'spin 0.8s linear infinite',
                    }}
                />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                    Restoring session…
                </span>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}
