import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  Target,
  LayoutGrid,
  BarChart2,
  Receipt,
  Star,
  Menu,
  X,
  ChevronRight,
  ArrowRight,
  Check,
  Zap,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

/* ─── Inline logo mark ─── */
function LogoMark({ size = 32 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(108,122,255,0.35)',
        flexShrink: 0,
      }}
    >
      <Wallet size={size * 0.5} color="#fff" strokeWidth={2.2} />
    </div>
  );
}

function WordMark({ size = 20 }) {
  return (
    <span style={{ fontSize: size, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>
      <span style={{ color: '#6c7aff' }}>Fin</span>
      <span style={{ color: 'var(--text-primary)' }}>Track</span>
    </span>
  );
}

/* ─── Feature card with intersection observer ─── */
function FeatureCard({ icon: Icon, title, description, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        background: 'var(--surface-card)',
        border: '1px solid var(--surface-border)',
        borderRadius: 'var(--radius-xl)',
        padding: '28px 24px',
        transition: `opacity 500ms ease ${delay}ms, transform 500ms ease ${delay}ms, box-shadow var(--transition-base), border-color var(--transition-base)`,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(108,122,255,0.35)';
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(108,122,255,0.12)';
        e.currentTarget.style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--surface-border)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-md)',
          background: 'rgba(108,122,255,0.10)',
          border: '1px solid rgba(108,122,255,0.20)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
          color: '#6c7aff',
        }}
      >
        <Icon size={20} strokeWidth={2} />
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{description}</div>
    </div>
  );
}

/* ─── Hero mock dashboard ─── */
function HeroMockup() {
  const bars = [55, 70, 45, 85, 60, 90, 75];
  return (
    <div
      style={{
        background: 'var(--surface-card)',
        border: '1px solid var(--surface-border)',
        borderRadius: 20,
        padding: '24px',
        maxWidth: 680,
        margin: '0 auto',
        boxShadow: '0 32px 80px rgba(0,0,0,0.15)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f87171' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#fbbf24' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#34d399' }} />
        <div style={{ flex: 1, height: 6, borderRadius: 99, background: 'var(--surface-sunken)', marginLeft: 8 }} />
      </div>

      {/* Balance card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4f5ef0 0%, #6c7aff 100%)',
          borderRadius: 16,
          padding: '20px 24px',
          marginBottom: 16,
          color: '#fff',
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Total Balance</div>
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>₹1,24,500</div>
        <div style={{ fontSize: 11, marginTop: 6, opacity: 0.65 }}>↑ +8.4% from last month</div>
      </div>

      {/* Stat cards row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Income', value: '₹45,000', color: '#34d399', bg: 'rgba(52,211,153,0.08)', border: 'rgba(52,211,153,0.20)' },
          { label: 'Expenses', value: '₹18,200', color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.20)' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 12, padding: '14px 16px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: s.color, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Mini bar chart */}
      <div style={{ background: 'var(--surface-sunken)', borderRadius: 12, padding: '16px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 12 }}>Spending — This Week</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 60 }}>
          {bars.map((h, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  width: '100%',
                  height: `${h}%`,
                  background: i === bars.length - 1
                    ? 'linear-gradient(180deg, #6c7aff, #4f5ef0)'
                    : 'rgba(108,122,255,0.25)',
                  borderRadius: '4px 4px 2px 2px',
                  transition: 'height 0.6s ease',
                }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
            <div key={d} style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600 }}>{d}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Main LandingPage ─── */
export default function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setHeroVisible(true), 80);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => { clearTimeout(timeout); window.removeEventListener('scroll', onScroll); };
  }, []);

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Features', action: () => scrollTo('features') },
    { label: 'How it works', action: () => scrollTo('how-it-works') },
  ];

  const features = [
    { icon: Receipt, title: 'Expense Tracking', description: 'Log every transaction instantly. Know exactly where your money goes with categorized views and history.' },
    { icon: Wallet, title: 'Account Management', description: 'Manage cash, bank accounts and cards in one place. Always know your real balance across all accounts.' },
    { icon: Target, title: 'Budget Planning', description: 'Set monthly budgets by category and get alerted before you overspend. Stay in control effortlessly.' },
    { icon: TrendingUp, title: 'Goal Tracking', description: 'Set savings goals and watch your progress grow week by week. Your financial goals, visualized.' },
    { icon: LayoutGrid, title: 'Smart Categories', description: 'Organize transactions into categories for a clear picture of your spending habits and patterns.' },
    { icon: BarChart2, title: 'Insightful Reports', description: 'Visual monthly reports so you can spot patterns, trends, and make better financial decisions.' },
  ];

  const stats = [
    { value: '10,000+', label: 'Active Users' },
    { value: '₹50Cr+', label: 'Tracked Monthly' },
    { value: '4.9★', label: 'User Rating' },
  ];

  return (
    <div style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-primary)', background: 'var(--surface-bg)', minHeight: '100vh' }}>

      {/* ─── NAVBAR ─── */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 clamp(16px, 4vw, 80px)',
          transition: 'all 0.3s ease',
          background: theme === 'dark'
            ? scrolled ? 'rgba(15,17,23,0.92)' : 'rgba(15,17,23,0.6)'
            : scrolled ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.7)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: scrolled ? '1px solid var(--surface-border)' : '1px solid transparent',
          boxShadow: scrolled ? 'var(--shadow-xs)' : 'none',
        }}
      >
        {/* Left: Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <LogoMark size={34} />
          <WordMark size={20} />
        </button>

        {/* Center: Nav links (desktop) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="landing-desktop-nav">
          {navLinks.map(l => (
            <button
              key={l.label}
              onClick={l.action}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '8px 14px', borderRadius: 8,
                fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)',
                transition: 'color 0.15s, background 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--surface-sunken)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'none'; }}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Right: CTA buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="landing-desktop-nav">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            style={{
              background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)',
              borderRadius: 10, padding: '8px', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)',
              transition: 'all 0.15s',
            }}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            onClick={() => navigate('/login')}
            style={{
              background: 'none', border: '1px solid var(--surface-border)',
              borderRadius: 10, padding: '8px 16px', cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--surface-border-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--surface-border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            Log in
          </button>
          <button
            onClick={() => navigate('/signup')}
            style={{
              background: 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
              border: 'none', borderRadius: 10, padding: '8px 18px', cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: '#fff',
              boxShadow: '0 2px 12px rgba(108,122,255,0.35)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(108,122,255,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(108,122,255,0.35)'; }}
          >
            Get Started
          </button>
        </div>

        {/* Mobile hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="landing-mobile-nav">
          <button
            onClick={toggleTheme}
            style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)', borderRadius: 8, padding: 8, cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ background: 'none', border: '1px solid var(--surface-border)', borderRadius: 8, padding: 8, cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 99,
            display: 'flex', justifyContent: 'flex-end',
          }}
        >
          <div onClick={() => setMobileMenuOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} />
          <div
            style={{
              position: 'relative', width: 280, height: '100%',
              background: 'var(--surface-elevated)', borderLeft: '1px solid var(--surface-border)',
              padding: '80px 24px 24px', display: 'flex', flexDirection: 'column', gap: 8,
              animation: 'slideInRight 0.25s ease-out',
            }}
          >
            {navLinks.map(l => (
              <button key={l.label} onClick={l.action} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '12px 16px', borderRadius: 10, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', textAlign: 'left' }}>
                {l.label}
              </button>
            ))}
            <div style={{ borderTop: '1px solid var(--surface-divider)', margin: '12px 0' }} />
            <button onClick={() => { setMobileMenuOpen(false); navigate('/login'); }} style={{ background: 'none', border: '1px solid var(--surface-border)', borderRadius: 10, padding: '12px 16px', cursor: 'pointer', fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Log in
            </button>
            <button onClick={() => { setMobileMenuOpen(false); navigate('/signup'); }} style={{ background: 'linear-gradient(135deg, #6c7aff, #4f5ef0)', border: 'none', borderRadius: 10, padding: '12px 16px', cursor: 'pointer', fontSize: 14, fontWeight: 600, color: '#fff', marginTop: 4 }}>
              Get Started Free
            </button>
          </div>
        </div>
      )}

      {/* ─── HERO ─── */}
      <section
        id="hero"
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 120,
          paddingBottom: 80,
          paddingLeft: 'clamp(16px, 4vw, 80px)',
          paddingRight: 'clamp(16px, 4vw, 80px)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background gradient */}
        <div
          style={{
            position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
            width: '80vw', height: '60vh',
            background: theme === 'dark'
              ? 'radial-gradient(ellipse at center top, rgba(108,122,255,0.12) 0%, transparent 70%)'
              : 'radial-gradient(ellipse at center top, rgba(108,122,255,0.07) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Badge */}
        <div
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 99,
            background: 'rgba(108,122,255,0.10)',
            border: '1px solid rgba(108,122,255,0.25)',
            marginBottom: 28,
            fontSize: 12, fontWeight: 600, color: '#6c7aff',
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(12px)',
            transition: 'opacity 500ms ease 0ms, transform 500ms ease 0ms',
          }}
        >
          <Star size={12} fill="#6c7aff" strokeWidth={0} />
          Your personal finance, simplified
        </div>

        {/* H1 */}
        <h1
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            margin: '0 0 20px 0',
            maxWidth: 720,
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 500ms ease 100ms, transform 500ms ease 100ms',
          }}
        >
          Take Control of{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #6c7aff 0%, #818cf8 50%, #a78bfa 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Your Money
          </span>
        </h1>

        {/* Subheadline */}
        <p
          style={{
            fontSize: 18,
            color: 'var(--text-secondary)',
            maxWidth: 520,
            lineHeight: 1.7,
            margin: '0 0 36px 0',
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 500ms ease 200ms, transform 500ms ease 200ms',
          }}
        >
          Track expenses, manage accounts, set budgets and reach your financial goals — all in one place.
        </p>

        {/* CTA Buttons */}
        <div
          style={{
            display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center',
            marginBottom: 24,
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 500ms ease 300ms, transform 500ms ease 300ms',
          }}
        >
          <button
            onClick={() => navigate('/signup')}
            style={{
              background: 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
              border: 'none', borderRadius: 12, padding: '14px 28px',
              fontSize: 15, fontWeight: 700, color: '#fff',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: '0 4px 20px rgba(108,122,255,0.4)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(108,122,255,0.55)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(108,122,255,0.4)'; }}
          >
            Start for Free <ArrowRight size={16} />
          </button>
          <button
            onClick={() => scrollTo('how-it-works')}
            style={{
              background: 'none',
              border: '1.5px solid var(--surface-border)',
              borderRadius: 12, padding: '14px 28px',
              fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--surface-border-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--surface-border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            See how it works <ChevronRight size={16} />
          </button>
        </div>

        {/* Social proof */}
        <div
          style={{
            fontSize: 13, color: 'var(--text-muted)', marginBottom: 64,
            display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'center',
            opacity: heroVisible ? 1 : 0,
            transition: 'opacity 600ms ease 400ms',
          }}
        >
          {['No credit card required', 'Free forever', 'Takes 30 seconds'].map((t, i) => (
            <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              {i > 0 && <span style={{ width: 3, height: 3, borderRadius: '50%', background: 'var(--text-muted)' }} />}
              <Check size={12} style={{ color: '#34d399' }} /> {t}
            </span>
          ))}
        </div>

        {/* Hero Mockup */}
        <div
          style={{
            width: '100%',
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.97)',
            transition: 'opacity 700ms ease 450ms, transform 700ms ease 450ms',
          }}
        >
          <HeroMockup />
        </div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section
        style={{
          borderTop: '1px solid var(--surface-border)',
          borderBottom: '1px solid var(--surface-border)',
          background: 'var(--surface-elevated)',
          padding: '28px clamp(16px, 4vw, 80px)',
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 0,
          }}
        >
          {stats.map((s, i) => (
            <div
              key={s.label}
              style={{
                textAlign: 'center',
                padding: '8px 0',
                borderRight: i < stats.length - 1 ? '1px solid var(--surface-divider)' : 'none',
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{s.value}</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section
        id="features"
        style={{
          padding: 'clamp(64px, 8vw, 100px) clamp(16px, 4vw, 80px)',
          maxWidth: 1200,
          margin: '0 auto',
        }}
      >
        {/* Section label */}
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 99, background: 'rgba(108,122,255,0.10)', border: '1px solid rgba(108,122,255,0.20)', fontSize: 11, fontWeight: 700, color: '#6c7aff', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            Features
          </div>
          <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.025em', margin: '0 0 12px 0', lineHeight: 1.2 }}>
            Everything you need to manage money
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
            Built for individuals who want clarity over their finances.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {features.map((f, i) => (
            <FeatureCard key={f.title} {...f} delay={i * 80} />
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section
        id="how-it-works"
        style={{
          padding: 'clamp(64px, 8vw, 100px) clamp(16px, 4vw, 80px)',
          background: 'var(--surface-elevated)',
          borderTop: '1px solid var(--surface-border)',
          borderBottom: '1px solid var(--surface-border)',
        }}
      >
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 99, background: 'rgba(108,122,255,0.10)', border: '1px solid rgba(108,122,255,0.20)', fontSize: 11, fontWeight: 700, color: '#6c7aff', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
              How it works
            </div>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.025em', margin: 0, lineHeight: 1.2 }}>
              Up and running in 3 simple steps
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0, position: 'relative' }} className="how-it-works-grid">
            {/* Connector line */}
            <div
              style={{
                position: 'absolute',
                top: 18,
                left: 'calc(16.67% + 18px)',
                right: 'calc(16.67% + 18px)',
                height: 1,
                borderTop: '2px dashed var(--surface-border)',
                zIndex: 0,
              }}
              className="connector-line"
            />
            {[
              { n: 1, title: 'Create your account', desc: 'Sign up in seconds with just your email. No card required, no complicated setup.' },
              { n: 2, title: 'Add your accounts', desc: 'Add your bank accounts, wallets, and cash balances. See everything in one dashboard.' },
              { n: 3, title: 'Start tracking', desc: 'Log transactions, set budgets and watch your finances come together beautifully.' },
            ].map((step) => (
              <div key={step.n} style={{ textAlign: 'center', padding: '0 24px', position: 'relative', zIndex: 1 }}>
                <div
                  style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6c7aff, #4f5ef0)',
                    color: '#fff', fontWeight: 800, fontSize: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 20px',
                    boxShadow: '0 4px 16px rgba(108,122,255,0.40)',
                  }}
                >
                  {step.n}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)' }}>{step.title}</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section
        style={{
          padding: 'clamp(64px, 8vw, 100px) clamp(16px, 4vw, 80px)',
          background: 'linear-gradient(135deg, #4f5ef0 0%, #6c7aff 60%, #818cf8 100%)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.025em', margin: '0 0 16px 0', lineHeight: 1.2 }}>
            Ready to take control of your finances?
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.8)', margin: '0 0 36px 0' }}>
            Join thousands who already track smarter with FinTrack.
          </p>
          <button
            onClick={() => navigate('/signup')}
            style={{
              background: '#fff',
              border: 'none', borderRadius: 12, padding: '14px 32px',
              fontSize: 15, fontWeight: 700, color: '#4f5ef0',
              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.22)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.15)'; }}
          >
            Get Started Free <Zap size={15} />
          </button>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer
        style={{
          borderTop: '1px solid var(--surface-border)',
          padding: 'clamp(32px, 5vw, 56px) clamp(16px, 4vw, 80px) 24px',
          background: 'var(--surface-bg)',
        }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          {/* Row 1 */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 32, marginBottom: 40 }}>
            {/* Logo + tagline */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <LogoMark size={30} />
                <WordMark size={18} />
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, maxWidth: 220 }}>
                Your personal finance companion
              </p>
            </div>
            {/* Nav links */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {[
                { label: 'Features', action: () => scrollTo('features') },
                { label: 'How it works', action: () => scrollTo('how-it-works') },
                { label: 'Log in', action: () => navigate('/login') },
                { label: 'Sign up', action: () => navigate('/signup') },
              ].map(l => (
                <button
                  key={l.label}
                  onClick={l.action}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 500, color: 'var(--text-muted)',
                    padding: '4px 10px', borderRadius: 6, transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2 */}
          <div style={{ borderTop: '1px solid var(--surface-divider)', paddingTop: 20, textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
              © 2025 FinTrack. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* ─── Responsive & Animation CSS ─── */}
      <style>{`
        .landing-desktop-nav { display: flex !important; }
        .landing-mobile-nav { display: none !important; }
        .how-it-works-grid { grid-template-columns: repeat(3, 1fr) !important; }
        .connector-line { display: block !important; }

        @media (max-width: 768px) {
          .landing-desktop-nav { display: none !important; }
          .landing-mobile-nav { display: flex !important; }
          .how-it-works-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
          .connector-line { display: none !important; }
        }

        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
