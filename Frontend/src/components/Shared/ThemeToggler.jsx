import { useContext } from 'react';
import { FiSun, FiMoon } from 'react-icons/fi';
import { ExpenseContext } from '../../context/ExpenseContext';

/**
 * ThemeToggler - Premium toggle between light and dark mode.
 */
export default function ThemeToggler() {
  const { theme, toggleTheme } = useContext(ExpenseContext);

  return (
    <button
      onClick={toggleTheme}
      className="btn-ghost p-2.5 rounded-xl transition-all"
      style={{
        border: '1.5px solid var(--surface-border)',
        background: 'var(--surface-sunken)',
      }}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <div className="w-4 h-4 flex items-center justify-center">
        {theme === 'dark' ? (
          <FiSun className="w-4 h-4 text-amber-400 animate-spin-slow" />
        ) : (
          <FiMoon className="w-4 h-4" style={{ color: '#6366f1' }} />
        )}
      </div>
    </button>
  );
}
