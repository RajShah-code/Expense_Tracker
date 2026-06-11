
import { NavLink } from 'react-router-dom';
import {
  FiX,
  FiGrid,
  FiList,
  FiTrendingUp,
  FiTrendingDown,
  FiCreditCard,
  FiTarget,
  FiPieChart,
  FiSettings,
  FiZap,
} from 'react-icons/fi';

const MENU_ITEMS = [
  { path: '/dashboard',              label: 'Dashboard',    icon: FiGrid },
  { path: '/dashboard/transactions', label: 'Transactions', icon: FiList },
  { path: '/dashboard/income',       label: 'Income',       icon: FiTrendingUp },
  { path: '/dashboard/expenses',     label: 'Expenses',     icon: FiTrendingDown },
  { path: '/dashboard/accounts',     label: 'Accounts',     icon: FiCreditCard },
  { path: '/dashboard/goals',        label: 'Goals',        icon: FiTarget },
  { path: '/dashboard/analytics',    label: 'Analytics',    icon: FiPieChart },
  { path: '/dashboard/settings',     label: 'Settings',     icon: FiSettings },
];

/**
 * MobileDrawer - Mobile full-page nav overlay.
 */
export default function MobileDrawer({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in"
      />

      {/* Panel */}
      <div
        className="relative flex flex-col w-full max-w-xs h-full shadow-2xl overflow-y-auto animate-fade-in-up"
        style={{ background: 'var(--surface-elevated)', borderRight: '1px solid var(--surface-border)' }}
      >
        {/* Header */}
        <div
          className="h-16 flex items-center justify-between px-5 shrink-0"
          style={{ borderBottom: '1px solid var(--surface-border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
              }}
            >
              <FiZap className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>
                FinVue
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Personal Finance
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-2 rounded-lg"
            aria-label="Close navigation"
          >
            <FiX className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={onClose}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User footer */}
        <div
          className="m-3 p-3 rounded-xl flex items-center gap-3"
          style={{ background: 'var(--surface-sunken)', border: '1px solid var(--surface-border)' }}
        >
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0"
            style={{
              background: 'rgba(16,185,129,0.12)',
              color: 'var(--brand-primary)',
              border: '1px solid rgba(16,185,129,0.25)',
            }}
          >
            RS
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              Raj Shah
            </div>
            <div className="text-[10px] font-medium truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
              shahr@finvue.com
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
