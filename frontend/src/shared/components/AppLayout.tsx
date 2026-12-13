import { Link, NavLink, Outlet } from 'react-router-dom';

interface NavItem {
  label: string;
  to: string;
}

const primaryNavItems: NavItem[] = [
  { label: 'Events', to: '/events' },
  { label: 'Bookings', to: '/bookings' },
  { label: 'Admin', to: '/admin' },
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

          <nav aria-label="Account navigation" className="flex items-center gap-1">
            {authNavItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={getNavLinkClassName}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
