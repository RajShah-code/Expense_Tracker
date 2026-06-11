import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

const ROUTE_LABELS = {
  'dashboard': 'Dashboard',
  'transactions': 'Transactions',
  'income': 'Income',
  'expenses': 'Expenses',
  'accounts': 'Accounts',
  'goals': 'Goals',
  'analytics': 'Analytics',
  'settings': 'Settings',
};

/**
 * Breadcrumbs - Renders route hierarchy with CSS variable theming.
 * Updated to handle /dashboard/* route structure.
 */
export default function Breadcrumbs() {
  const { pathname } = useLocation();

  // Strip leading slash and split
  const rawPaths = pathname.split('/').filter(Boolean);

  // If we're at /dashboard, show "Dashboard" only
  // If at /dashboard/transactions, show "Dashboard > Transactions"
  const isDashboard = rawPaths[0] === 'dashboard';

  const paths = isDashboard ? rawPaths : rawPaths;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
      <Link
        to="/dashboard"
        className="flex items-center gap-1 transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        <FiHome className="w-3.5 h-3.5" />
      </Link>

      {paths.length > 0 ? (
        paths.map((path, idx) => {
          const to = `/${paths.slice(0, idx + 1).join('/')}`;
          const isLast = idx === paths.length - 1;
          const label = ROUTE_LABELS[path.toLowerCase()] || path;

          // Skip rendering the "dashboard" segment as a crumb (Home icon covers it)
          if (path.toLowerCase() === 'dashboard' && idx === 0) {
            if (paths.length === 1) {
              // At /dashboard exactly — show Dashboard label
              return (
                <React.Fragment key={to}>
                  <FiChevronRight className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
                  <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Dashboard</span>
                </React.Fragment>
              );
            }
            return null; // Skip /dashboard prefix for deeper routes — Home icon is the root
          }

          return (
            <React.Fragment key={to}>
              <FiChevronRight className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
              {isLast ? (
                <span className="capitalize font-bold" style={{ color: 'var(--text-primary)' }}>
                  {label}
                </span>
              ) : (
                <Link
                  to={to}
                  className="capitalize transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {label}
                </Link>
              )}
            </React.Fragment>
          );
        })
      ) : (
        <>
          <FiChevronRight className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
          <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Dashboard</span>
        </>
      )}
    </nav>
  );
}
