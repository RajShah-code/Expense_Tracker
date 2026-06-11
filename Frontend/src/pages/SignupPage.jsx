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

function DecorativePanel() {
  return (
    <div
      style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #4f5ef0 0%, #6c7aff 60%, #818cf8 100%)',
        padding: '60px 48px', position: 'relative', overflow: 'hidden', minHeight: '100vh',
      }}
    >
      <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 360, textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 48 }}>
          <LogoMark size={40} white />
          <WordMark size={22} white />
        </div>

        <blockquote style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.5, color: '#fff', margin: '0 0 48px 0', letterSpacing: '-0.01em' }}>
          "The best time to start tracking was yesterday. The second best time is now."
        </blockquote>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {['✓  Free to use, always', '✓  All accounts in one place', '✓  Beautiful financial insights'].map(t => (
            <div
              key={t}
              style={{
                background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: 10, padding: '11px 18px', fontSize: 13, fontWeight: 600, color: '#fff', textAlign: 'left',
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** ─── SIGNUP PAGE ─── */
export default function SignupPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { signup, user } = useAuth();

  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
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

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = 'Username is required';
    else if (form.username.trim().length < 3) errs.username = 'At least 3 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Minimum 8 characters';
    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (form.confirmPassword !== form.password) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    setServerError('');
    try {
      await signup(form.username.trim(), form.email.trim().toLowerCase(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Signup failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = (hasError) => ({
    width: '100%', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
    color: 'var(--text-primary)', background: 'var(--surface-elevated)',
    border: `1.5px solid ${hasError ? 'var(--color-error, #f87171)' : 'var(--surface-border)'}`,
    borderRadius: 10, padding: '11px 14px', outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s', boxSizing: 'border-box',
  });

  const pwInputStyle = (hasError) => ({ ...inputStyle(hasError), paddingRight: 44 });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-sans)', background: 'var(--surface-bg)', color: 'var(--text-primary)' }}>
      {/* Left decorative panel */}
      <div className="auth-left-panel">
        <DecorativePanel />
      </div>

      {/* Right: form panel */}
      <div
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: 'clamp(32px, 5vw, 64px) clamp(20px, 5vw, 60px)',
          minHeight: '100vh', overflowY: 'auto', position: 'relative',
          background: 'var(--surface-bg)',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateX(0)' : 'translateX(24px)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
        }}
      >
        {/* Theme toggle + back */}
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

        {/* Form */}
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
            <LogoMark size={34} />
            <WordMark size={19} />
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 6px 0', color: 'var(--text-primary)' }}>
            Create your account
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '0 0 28px 0' }}>
            Start tracking your finances for free
          </p>

          {/* Server error banner */}
          {serverError && (
            <div style={{ padding: '10px 14px', borderRadius: 10, marginBottom: 20, background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171', fontSize: 13, fontWeight: 600 }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            <FormField id="username" label="Username" error={errors.username}>
              <input
                id="username" type="text" placeholder="e.g. raj_shah"
                value={form.username} onChange={handleChange('username')}
                autoComplete="username" disabled={isSubmitting}
                style={inputStyle(!!errors.username)}
                onFocus={e => { e.target.style.borderColor = '#6c7aff'; e.target.style.boxShadow = '0 0 0 3px rgba(108,122,255,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = errors.username ? 'var(--color-error, #f87171)' : 'var(--surface-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </FormField>

            <FormField id="email" label="Email address" error={errors.email}>
              <input
                id="email" type="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange('email')}
                autoComplete="email" disabled={isSubmitting}
                style={inputStyle(!!errors.email)}
                onFocus={e => { e.target.style.borderColor = '#6c7aff'; e.target.style.boxShadow = '0 0 0 3px rgba(108,122,255,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = errors.email ? 'var(--color-error, #f87171)' : 'var(--surface-border)'; e.target.style.boxShadow = 'none'; }}
              />
            </FormField>

            <FormField id="password" label="Password" error={errors.password}>
              <div style={{ position: 'relative' }}>
                <input
                  id="password" type={showPw ? 'text' : 'password'} placeholder="Create a password"
                  value={form.password} onChange={handleChange('password')}
                  autoComplete="new-password" disabled={isSubmitting}
                  style={pwInputStyle(!!errors.password)}
                  onFocus={e => { e.target.style.borderColor = '#6c7aff'; e.target.style.boxShadow = '0 0 0 3px rgba(108,122,255,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = errors.password ? 'var(--color-error, #f87171)' : 'var(--surface-border)'; e.target.style.boxShadow = 'none'; }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }} aria-label={showPw ? 'Hide password' : 'Show password'}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            <FormField id="confirm-password" label="Confirm password" error={errors.confirmPassword}>
              <div style={{ position: 'relative' }}>
                <input
                  id="confirm-password" type={showConfirmPw ? 'text' : 'password'} placeholder="Repeat your password"
                  value={form.confirmPassword} onChange={handleChange('confirmPassword')}
                  autoComplete="new-password" disabled={isSubmitting}
                  style={pwInputStyle(!!errors.confirmPassword)}
                  onFocus={e => { e.target.style.borderColor = '#6c7aff'; e.target.style.boxShadow = '0 0 0 3px rgba(108,122,255,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = errors.confirmPassword ? 'var(--color-error, #f87171)' : 'var(--surface-border)'; e.target.style.boxShadow = 'none'; }}
                />
                <button type="button" onClick={() => setShowConfirmPw(!showConfirmPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }} aria-label={showConfirmPw ? 'Hide password' : 'Show password'}>
                  {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                background: isSubmitting ? 'rgba(108,122,255,0.6)' : 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
                border: 'none', borderRadius: 10, padding: '13px', fontSize: 14, fontWeight: 700,
                color: '#fff', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(108,122,255,0.40)', transition: 'all 0.2s ease', marginTop: 4,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
              onMouseEnter={e => { if (!isSubmitting) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(108,122,255,0.55)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(108,122,255,0.40)'; }}
            >
              {isSubmitting && <Loader size={15} style={{ animation: 'spin 0.8s linear infinite' }} />}
              {isSubmitting ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
            By signing up, you agree to our{' '}
            <span style={{ color: '#6c7aff', cursor: 'pointer', fontWeight: 500 }}>Terms of Service</span>
            {' '}and{' '}
            <span style={{ color: '#6c7aff', cursor: 'pointer', fontWeight: 500 }}>Privacy Policy</span>.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--surface-divider)' }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--surface-divider)' }} />
          </div>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#6c7aff', fontWeight: 600, textDecoration: 'none' }}>
              Log in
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
