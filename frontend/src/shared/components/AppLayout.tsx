import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';

interface NavItem {
  label: string;
  to: string;
}

const baseNavItems: NavItem[] = [
  { label: 'Events', to: '/events' },
  { label: 'Bookings', to: '/bookings' },
];

const authNavItems: NavItem[] = [
  { label: 'Login', to: '/login' },
  { label: 'Register', to: '/register' },
];

function getNavLinkClassName({ isActive }: { isActive: boolean }): string {
  const base =
    'inline-flex items-center whitespace-nowrap rounded-md border px-3 py-1.5 text-sm font-medium leading-5 transition-colors';
  return isActive
    ? `${base} border-terminal-border bg-terminal-elevated text-terminal-blue`
    : `${base} border-transparent text-terminal-text/80 hover:bg-terminal-elevated hover:text-terminal-text`;
}

/**
 * Shared application shell with top navigation bar and main content outlet.
 */
export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const primaryNavItems =
    user?.role === 'ADMIN' ? [...baseNavItems, { label: 'Admin', to: '/admin' }] : baseNavItems;

  function handleLogout(): void {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-terminal-bg text-terminal-text">
      <header className="border-b border-terminal-border bg-terminal-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              to="/events"
              className="flex items-center gap-2 font-mono text-base font-semibold tracking-tight text-terminal-text hover:text-terminal-blue"
            >
              <span className="text-terminal-green">&gt;_</span>
              <span>Eventify</span>
            </Link>
            <nav aria-label="Primary navigation" className="flex items-center gap-1">
              {primaryNavItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={getNavLinkClassName}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <nav aria-label="Account navigation" className="flex shrink-0 items-center gap-3">
            {user ? (
              <>
                <span className="whitespace-nowrap text-sm leading-5 text-terminal-text/85">
                  {user.name}
                  {user.role === 'ADMIN' ? (
                    <span className="text-terminal-purple"> (admin)</span>
                  ) : null}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-terminal-border bg-terminal-elevated px-3 py-1.5 text-sm font-medium leading-5 text-terminal-red transition-colors hover:border-terminal-red/50 hover:bg-terminal-red/10"
                >
                  Logout
                </button>
              </>
            ) : (
              authNavItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={getNavLinkClassName}>
                  {item.label}
                </NavLink>
              ))
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
