import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();

  return (
    <div className={`app ${theme}`}>
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">

          {/* Application name */}
          <NavLink
            to="/"
            className="mr-auto text-lg font-semibold text-fg"
          >
            frontend-lab
          </NavLink>

          {/* Navigation links */}
          <NavLink
            to="/users"
            className="text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-primary"
          >
            Users
          </NavLink>

          {/* Login / Logout */}
          {user ? (
            <button
              onClick={logout}
              className="rounded-card border border-line bg-surface px-3 py-2 text-fg"
            >
              Logout ({user.name})
            </button>
          ) : (
            <NavLink
              to="/login"
              className="text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-primary"
            >
              Login
            </NavLink>
          )}

          {/* Theme toggle */}
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="rounded-card border border-line bg-surface px-3 py-2 text-fg"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

        </nav>
      </header>

      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}