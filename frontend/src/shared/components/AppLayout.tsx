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
  const base = 'rounded-md px-3 py-1.5 text-sm font-medium transition-colors';
  return isActive
    ? `${base} bg-slate-900 text-white`
    : `${base} text-slate-600 hover:bg-slate-100 hover:text-slate-900`;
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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/events" className="text-base font-semibold tracking-tight text-slate-900">
              Event Ticket Booking
            </Link>
            <nav aria-label="Primary navigation" className="flex items-center gap-1">
              {primaryNavItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={getNavLinkClassName}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <nav aria-label="Account navigation" className="flex items-center gap-2">
            {user ? (
              <>
                <span className="text-sm text-slate-600">
                  {user.name}
                  {user.role === 'ADMIN' ? (
                    <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">
                      Admin
                    </span>
                  ) : null}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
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
