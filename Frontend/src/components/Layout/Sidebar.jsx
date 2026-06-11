
import { NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiList,
  FiTrendingUp,
  FiTrendingDown,
  FiCreditCard,
  FiTarget,
  FiPieChart,
  FiSettings,
  FiChevronLeft,
  FiChevronRight,
  FiZap,
} from 'react-icons/fi';

const MENU_ITEMS = [
  { path: '/dashboard',              label: 'Dashboard',    icon: FiGrid,         group: 'main' },
  { path: '/dashboard/transactions', label: 'Transactions', icon: FiList,         group: 'main' },
  { path: '/dashboard/income',       label: 'Income',       icon: FiTrendingUp,   group: 'finance' },
  { path: '/dashboard/expenses',     label: 'Expenses',     icon: FiTrendingDown, group: 'finance' },
  { path: '/dashboard/accounts',     label: 'Accounts',     icon: FiCreditCard,   group: 'finance' },
  { path: '/dashboard/goals',        label: 'Goals',        icon: FiTarget,       group: 'finance' },
  { path: '/dashboard/analytics',    label: 'Analytics',    icon: FiPieChart,     group: 'insight' },
  { path: '/dashboard/settings',     label: 'Settings',     icon: FiSettings,     group: 'meta' },
];

const GROUP_LABELS = {
  main:    'Overview',
  finance: 'Finance',
  insight: 'Insights',
  meta:    'System',
};

/**
 * Sidebar - Collapsible premium navigation sidebar.
 */
export default function Sidebar({ collapsed, setCollapsed }) {
  // Group nav items
  const groups = ['main', 'finance', 'insight', 'meta'];

  return (
    <aside
      className={`hidden md:flex flex-col h-screen sticky top-0 z-40 transition-all duration-300 overflow-y-auto overflow-x-hidden ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
      style={{
        background: 'var(--surface-elevated)',
        borderRight: '1px solid var(--surface-border)',
      }}
    >

      {/* ── Brand Header ── */}
      <div
        className={`h-16 flex items-center shrink-0 border-b ${collapsed ? 'justify-center px-0' : 'justify-between px-5'}`}
        style={{ borderColor: 'var(--surface-border)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo mark */}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md"
            style={{
              background: 'linear-gradient(135deg, #10b981, #059669)',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.35)',
            }}
          >
            <FiZap className="w-4.5 h-4.5 text-white" />
          </div>

          {!collapsed && (
            <div className="overflow-hidden">
              <div
                className="font-extrabold text-base tracking-tight leading-none"
                style={{ color: 'var(--text-primary)' }}
              >
                FinVue
              </div>
              <div
                className="text-[10px] font-semibold tracking-wider uppercase mt-0.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Personal Finance
              </div>
            </div>
          )}
        </div>

        {/* Collapse Toggle */}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="btn-ghost p-1.5 rounded-lg"
            aria-label="Collapse sidebar"
          >
            <FiChevronLeft className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setCollapsed(false)}
            className="btn-ghost p-2 rounded-lg"
            aria-label="Expand sidebar"
          >
            <FiChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>
      )}

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-4 space-y-6">
        {groups.map((group) => {
          const items = MENU_ITEMS.filter((i) => i.group === group);
          if (!items.length) return null;

          return (
            <div key={group} className="space-y-0.5">
              {/* Group label */}
              {!collapsed && (
                <div
                  className="px-3 mb-2 text-[9px] font-bold uppercase tracking-[0.12em]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {GROUP_LABELS[group]}
                </div>
              )}

              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/dashboard'}
                    className={({ isActive }) =>
                      `nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0 py-3' : ''}`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    {!collapsed && (
                      <span className="text-sm truncate">{item.label}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* ── Profile Footer ── */}
      {!collapsed && (
        <div
          className="mx-3 mb-4 p-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer"
          style={{
            background: 'var(--surface-sunken)',
            border: '1px solid var(--surface-border)',
          }}
        >
          {/* Avatar */}
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.08))',
              color: 'var(--brand-primary)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
            }}
          >
            RS
          </div>
          <div className="min-w-0 flex-1">
            <div
              className="text-xs font-bold truncate leading-none"
              style={{ color: 'var(--text-primary)' }}
            >
              Raj Shah
            </div>
            <div
              className="text-[10px] truncate mt-0.5 font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              shahr@finvue.com
            </div>
          </div>
        </div>
      )}

      {/* Collapsed avatar-only footer */}
      {collapsed && (
        <div className="flex justify-center mb-4">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer"
            style={{
              background: 'rgba(16, 185, 129, 0.12)',
              color: 'var(--brand-primary)',
              border: '1px solid rgba(16, 185, 129, 0.20)',
            }}
            title="Raj Shah"
          >
            RS
          </div>
        </div>
      )}

    </aside>
  );
}
