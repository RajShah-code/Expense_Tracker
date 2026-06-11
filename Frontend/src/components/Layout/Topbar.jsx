import { useState } from 'react';
import { FiMenu, FiSearch, FiX } from 'react-icons/fi';
import { useNavigate, useLocation } from 'react-router-dom';
import ThemeToggler from '../Shared/ThemeToggler';
import Breadcrumbs from './Breadcrumbs';

/**
 * Topbar - Main header with search, breadcrumbs, and user panel.
 * FIX 3: Global search navigates to /transactions?search=<query> and filters there.
 */
export default function Topbar({ onMenuOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Local search state — used only for the topbar input display
  const [localSearch, setLocalSearch] = useState('');

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setLocalSearch(val);

    // Navigate to transactions page with search query as URL param
    if (val.trim()) {
      navigate(`/dashboard/transactions?search=${encodeURIComponent(val.trim())}`);
    } else if (location.pathname.includes('/transactions')) {
      // If already on transactions and cleared, reset the param
      navigate('/dashboard/transactions');
    }
  };

  const handleClearSearch = () => {
    setLocalSearch('');
    if (location.pathname.includes('/transactions')) {
      navigate('/dashboard/transactions');
    }
  };

  return (
    <header
      className="h-16 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shrink-0"
      style={{
        background: 'rgba(var(--surface-elevated-rgb, 255,255,255), 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--surface-border)',
        backgroundColor: 'var(--surface-elevated)',
        boxShadow: '0 1px 0 var(--surface-border)',
      }}
    >

      {/* ── Left: Mobile menu + Breadcrumbs ── */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuOpen}
          className="md:hidden p-2 rounded-lg transition-colors btn-ghost"
          aria-label="Open navigation drawer"
        >
          <FiMenu className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
        </button>

        {/* Desktop breadcrumbs */}
        <div className="hidden md:block">
          <Breadcrumbs />
        </div>
      </div>

      {/* ── Center: Search bar ── */}
      {/* FIX 4: Proper icon + placeholder alignment */}
      <div className="flex-1 max-w-sm mx-4 hidden sm:block">
        <div className="topbar-search" style={{ position: 'relative', display: 'flex', alignItems: 'center', borderRadius: '10px', overflow: 'hidden' }}>
          <FiSearch
            style={{
              position: 'absolute',
              left: '12px',
              width: '14px',
              height: '14px',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
              flexShrink: 0,
            }}
          />
          <input
            type="text"
            placeholder="Search transactions..."
            value={localSearch}
            onChange={handleSearchChange}
            aria-label="Global transaction search"
            style={{
              paddingLeft: '36px',
              paddingRight: localSearch ? '32px' : '14px',
              paddingTop: '9px',
              paddingBottom: '9px',
              fontSize: '13px',
              fontWeight: 500,
              background: 'transparent',
              border: 0,
              outline: 'none',
              width: '100%',
              color: 'var(--text-primary)',
            }}
          />
          {localSearch && (
            <button
              onClick={handleClearSearch}
              style={{
                position: 'absolute',
                right: '10px',
                padding: '2px',
                borderRadius: '9999px',
                color: 'var(--text-muted)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
              }}
              aria-label="Clear search"
            >
              <FiX style={{ width: '12px', height: '12px' }} />
            </button>
          )}
        </div>
      </div>

      {/* ── Right: Actions + User ── */}
      <div className="flex items-center gap-2">

        {/* Theme Toggle */}
        <ThemeToggler />

        {/* Divider */}
        <div
          className="w-px h-5 hidden sm:block"
          style={{ background: 'var(--surface-divider)' }}
        />

        {/* User Card */}
        <div className="flex items-center gap-2.5 pl-1">
          {/* Avatar */}
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs select-none cursor-pointer transition-all hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.08))',
              color: 'var(--brand-primary)',
              border: '1.5px solid rgba(16, 185, 129, 0.25)',
            }}
          >
            RS
          </div>

          {/* Name + role */}
          <div className="hidden sm:block text-left">
            <div
              className="text-xs font-bold leading-none"
              style={{ color: 'var(--text-primary)' }}
            >
              Raj Shah
            </div>
            <div
              className="text-[10px] font-semibold uppercase tracking-wide mt-0.5"
              style={{ color: 'var(--text-muted)' }}
            >
              Admin
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
