import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ExpenseProvider } from './context/ExpenseContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Layout/Sidebar';
import Topbar from './components/Layout/Topbar';
import MobileDrawer from './components/Layout/MobileDrawer';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Income from './pages/Income';
import Expenses from './pages/Expenses';
import Accounts from './pages/Accounts';
import Goals from './pages/Goals';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

/**
 * AppShell — Authenticated dashboard shell.
 * Wrapped by ExpenseProvider so all dashboard pages share data context.
 */
function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ExpenseProvider>
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--surface-bg)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>

        {/* Sidebar - Desktop */}
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

        {/* Mobile Drawer */}
        <MobileDrawer isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

        {/* Main View Shell */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* Global Topbar */}
          <Topbar onMenuOpen={() => setMobileMenuOpen(true)} />

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 transition-all duration-300" style={{ background: 'var(--surface-bg)' }}>
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="income" element={<Income />} />
              <Route path="expenses" element={<Expenses />} />
              <Route path="accounts" element={<Accounts />} />
              <Route path="goals" element={<Goals />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<Settings />} />
            </Routes>
          </main>
        </div>

      </div>
    </ExpenseProvider>
  );
}

/**
 * App — Root with AuthProvider wrapping everything.
 *
 * Route structure:
 *   /            → LandingPage  (public)
 *   /login       → LoginPage    (public)
 *   /signup      → SignupPage   (public)
 *   /dashboard/* → AppShell     (protected — requires login)
 */
function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected dashboard */}
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
