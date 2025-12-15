import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { usePermissions } from '../../hooks/usePermissions';
import type { Permission, Role } from '../../lib/constants';

interface ProtectedRouteProps {
  children: React.ReactNode;
  permission?: Permission;
  role?: Role;
  anyPermission?: Permission[];
  anyRole?: Role[];
}

const ProtectedRoute = ({
  children,
  permission,
  role,
  anyPermission,
  anyRole,
}: ProtectedRouteProps) => {
  const { isAuthenticated } = useAuth();
  const { hasPermission, hasRole, permissions, roles } = usePermissions();
  
  const checkPermission = permission ? hasPermission(permission) : true;
  const checkRole = role ? hasRole(role) : true;
  const checkAnyPermission = anyPermission
    ? anyPermission.some((p) => permissions.includes(p))
    : true;
  const checkAnyRole = anyRole ? anyRole.some((r) => roles.includes(r)) : true;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const hasAccess =
    checkPermission && checkRole && checkAnyPermission && checkAnyRole;

  if (!hasAccess) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

