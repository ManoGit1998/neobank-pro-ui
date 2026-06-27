import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Mirrors the backend's @PreAuthorize role checks on the frontend — this is
 * purely a UX convenience (hide nav items and routes a user can't use) and
 * is NOT a security boundary by itself. The real enforcement is server-side:
 * every backend endpoint re-checks the role via the JWT/X-User-Role header
 * regardless of what the frontend does or doesn't render. A user editing
 * localStorage to fake a role would still get a real 403 from the API.
 */
export default function RoleGuard({ allowedRoles }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
