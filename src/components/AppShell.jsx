import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const CUSTOMER_LINKS = [
  { to: '/dashboard', icon: 'ti-layout-grid', label: 'Dashboard' },
  { to: '/transfer', icon: 'ti-arrows-exchange', label: 'Transfer' },
  { to: '/transactions', icon: 'ti-receipt', label: 'Transactions' },
  { to: '/loans', icon: 'ti-building-bank', label: 'Loans' },
];

const MANAGER_LINKS = [
  { to: '/admin/loans', icon: 'ti-clipboard-check', label: 'Review loans' },
  { to: '/admin/accounts', icon: 'ti-users', label: 'All accounts' },
];

function initials(firstName, lastName) {
  return `${(firstName || '?')[0]}${(lastName || '')[0] || ''}`.toUpperCase();
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isPrivileged = user?.role === 'MANAGER' || user?.role === 'ADMIN';

  async function handleLogout() {
    await logout();
    showToast('Signed out', 'success');
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">N</div>
          <div className="sidebar-brand-text">NeoBank</div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Banking</div>
          {CUSTOMER_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <i className={`ti ${link.icon} sidebar-link-icon`} aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}

          {isPrivileged && (
            <>
              <div className="sidebar-section-label">Manager</div>
              {MANAGER_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <i className={`ti ${link.icon} sidebar-link-icon`} aria-hidden="true" />
                  {link.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{initials(user?.firstName, user?.lastName)}</div>
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}
