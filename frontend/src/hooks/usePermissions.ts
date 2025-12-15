import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { Role, Permission } from '../lib/constants';

export const useHasRole = (role: Role): boolean => {
  const { user } = useSelector((state: RootState) => state.auth);
  if (!user) return false;
  return user.roles.some((r) => r.codename === role);
};

export const useHasPermission = (permission: Permission): boolean => {
  const { user } = useSelector((state: RootState) => state.auth);
  if (!user) return false;
  return user.permissions.some((p) => p.codename === permission);
};

export const useHasAnyRole = (roles: Role[]): boolean => {
  const { user } = useSelector((state: RootState) => state.auth);
  if (!user) return false;
  return roles.some((role) => user.roles.some((r) => r.codename === role));
};

export const useHasAnyPermission = (permissions: Permission[]): boolean => {
  const { user } = useSelector((state: RootState) => state.auth);
  if (!user) return false;
  return permissions.some((permission) =>
    user.permissions.some((p) => p.codename === permission)
  );
};

export const usePermissions = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const userRoles = user?.roles.map((r) => r.codename) || [];
  const userPermissions = user?.permissions.map((p) => p.codename) || [];
  
  return {
    roles: userRoles,
    permissions: userPermissions,
    hasRole: (role: Role) => userRoles.includes(role),
    hasPermission: (permission: Permission) => userPermissions.includes(permission),
  };
};

