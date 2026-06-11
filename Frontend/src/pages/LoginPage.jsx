import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Wallet, Sun, Moon, ArrowLeft, Loader } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';

function LogoMark({ size = 32, white = false }) {
  return (
    <div
      style={{
        width: size, height: size,
        borderRadius: size * 0.29,
        background: white ? 'rgba(255,255,255,0.20)' : 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: white ? 'none' : '0 4px 12px rgba(108,122,255,0.35)',
        flexShrink: 0,
        border: white ? '1.5px solid rgba(255,255,255,0.3)' : 'none',
      }}
    >
      <Wallet size={size * 0.5} color="#fff" strokeWidth={2.2} />
    </div>
  );
}

function WordMark({ size = 20, white = false }) {
  return (
    <span style={{ fontSize: size, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>
      <span style={{ color: white ? 'rgba(255,255,255,0.9)' : '#6c7aff' }}>Fin</span>
      <span style={{ color: white ? '#fff' : 'var(--text-primary)' }}>Track</span>
    </span>
  );
}

function FormField({ id, label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={id} style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
      {children}
      {error && (
        <span style={{ fontSize: 11, color: 'var(--color-error, #f87171)', fontWeight: 600, marginTop: 2 }}>
          {error}
        </span>
      )}
    </div>
  );
}

function DecorativePanel({ quote }) {
  return (
    <div
      style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #4f5ef0 0%, #6c7aff 60%, #818cf8 100%)',
        padding: '60px 48px',
        position: 'relative', overflow: 'hidden',
        minHeight: '100vh',
      }}
    >
      <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 360, textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 48 }}>
          <LogoMark size={40} white />
          <WordMark size={22} white />
        </div>

        <blockquote style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.45, color: '#fff', margin: '0 0 48px 0', letterSpacing: '-0.01em' }}>
          "{quote}"
        </blockquote>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Total Balance', value: '₹1,24,500', sub: '↑ +8.4% this month' },
            { label: 'Monthly Savings', value: '₹26,800', sub: 'Goal: 30% achieved' },
          ].map(card => (
            <div
              key={card.label}
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.18)',
                borderRadius: 16,
                padding: '16px 20px',
                backdropFilter: 'blur(8px)',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{card.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>{card.value}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>{card.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** ─── LOGIN PAGE ─── */
export default function LoginPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { login, user } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  // If already logged in, go straight to dashboard
  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = 'Invalid email address';
    }
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    setServerError('');
    try {
      await login(form.email.trim().toLowerCase(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = (hasError) => ({
    width: '100%',
    fontFamily: 'var(--font-sans)',
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--text-primary)',
    background: 'var(--surface-elevated)',
    border: `1.5px solid ${hasError ? 'var(--color-error, #f87171)' : 'var(--surface-border)'}`,
    borderRadius: 10,
    padding: '11px 14px',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    boxSizing: 'border-box',
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-sans)', background: 'var(--surface-bg)', color: 'var(--text-primary)' }}>
      {/* Left panel — desktop only */}
      <div className="auth-left-panel">
        <DecorativePanel quote="Financial clarity starts with a single step." />
      </div>

      {/* Right: form panel */}
      <div
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: 'clamp(32px, 5vw, 64px) clamp(20px, 5vw, 60px)',
          minHeight: '100vh', position: 'relative',
          background: 'var(--surface-bg)',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateX(0)' : 'translateX(24px)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
        }}
      >
        {/* Theme toggle + back link */}
        <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            onClick={() => navigate('/')}
            style={{ background: 'none', border: '1px solid var(--surface-border)', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <ArrowLeft size={12} /> Back
          </button>
          <button
            onClick={toggleTheme}
            style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)', borderRadius: 8, padding: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', transition: 'all 0.15s' }}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>

        {/* Form card */}
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <LogoMark size={34} />
            <WordMark size={19} />
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 6px 0', color: 'var(--text-primary)' }}>
            Welcome back
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '0 0 32px 0' }}>
            Log in to your FinTrack account
          </p>

          {/* Server error banner */}
          {serverError && (
            <div style={{ padding: '10px 14px', borderRadius: 10, marginBottom: 20, background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171', fontSize: 13, fontWeight: 600 }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            <FormField id="email" label="Email address" error={errors.email}>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange('email')}
                autoComplete="email"
                disabled={isSubmitting}
                style={inputStyle(!!errors.email)}
                onFocus={e => { e.target.style.borderColor = '#6c7aff'; e.target.style.boxShadow = '0 0 0 3px rgba(108,122,255,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = errors.email ? 'var(--color-error, #f87171)' : 'var(--surface-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </FormField>

            <FormField id="password" label="Password" error={errors.password}>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange('password')}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  style={{ ...inputStyle(!!errors.password), paddingRight: 44 }}
                  onFocus={e => { e.target.style.borderColor = '#6c7aff'; e.target.style.boxShadow = '0 0 0 3px rgba(108,122,255,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = errors.password ? 'var(--color-error, #f87171)' : 'var(--surface-border)'; e.target.style.boxShadow = 'none'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                background: isSubmitting ? 'rgba(108,122,255,0.6)' : 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
                border: 'none', borderRadius: 10,
                padding: '13px', fontSize: 14, fontWeight: 700,
                color: '#fff', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(108,122,255,0.40)',
                transition: 'all 0.2s ease',
                marginTop: 4,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
              onMouseEnter={e => { if (!isSubmitting) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(108,122,255,0.55)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(108,122,255,0.40)'; }}
            >
              {isSubmitting && <Loader size={15} style={{ animation: 'spin 0.8s linear infinite' }} />}
              {isSubmitting ? 'Signing in…' : 'Log in'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '28px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--surface-divider)' }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--surface-divider)' }} />
          </div>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: '#6c7aff', fontWeight: 600, textDecoration: 'none' }}>
              Sign up
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-left-panel { display: flex; flex: 1; max-width: 48%; }
        @media (max-width: 768px) { .auth-left-panel { display: none !important; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
