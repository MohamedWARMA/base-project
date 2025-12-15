import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Users,
  Shield,
  Key,
  Settings,
  X,
} from 'lucide-react';
import { setSidebarOpen } from '../../store/slices/uiSlice';
import { useHasPermission } from '../../hooks/usePermissions';
import { PERMISSIONS } from '../../lib/constants';
import type { RootState } from '../../store/store';
import { cn } from '../../lib/utils';

interface MenuItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  permission?: string;
}

const Sidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((state: RootState) => state.ui.sidebarOpen);
  const sidebarCollapsed = useSelector((state: RootState) => state.ui.sidebarCollapsed);
  const hasUsersView = useHasPermission(PERMISSIONS.USERS_VIEW);
  const hasRolesView = useHasPermission(PERMISSIONS.ROLES_VIEW);

  const menuItems: MenuItem[] = [
    {
      label: t('nav.dashboard'),
      path: '/',
      icon: LayoutDashboard,
    },
    {
      label: t('nav.users'),
      path: '/users',
      icon: Users,
      permission: PERMISSIONS.USERS_VIEW,
    },
    {
      label: t('nav.roles'),
      path: '/roles',
      icon: Shield,
      permission: PERMISSIONS.ROLES_VIEW,
    },
    {
      label: t('nav.permissions'),
      path: '/permissions',
      icon: Key,
      permission: PERMISSIONS.ROLES_VIEW,
    },
    {
      label: t('nav.settings'),
      path: '/settings',
      icon: Settings,
    },
  ];

  const filteredMenuItems = menuItems.filter((item) => {
    if (!item.permission) return true;
    if (item.permission === PERMISSIONS.USERS_VIEW) return hasUsersView;
    if (item.permission === PERMISSIONS.ROLES_VIEW) return hasRolesView;
    return true;
  });

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          // Desktop: colonne fixe à gauche, pleine hauteur dans le flex parent
          'hidden lg:flex lg:flex-col lg:h-full lg:border-r lg:border-gray-200 lg:bg-white lg:dark:border-gray-700 lg:dark:bg-gray-800 lg:transition-all lg:duration-300',
          sidebarCollapsed ? 'lg:w-16' : 'lg:w-64',
          // Mobile: drawer plein écran
          'fixed inset-y-0 left-0 z-40 w-64 transform bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Close button (mobile) */}
          <div className="flex items-center justify-between p-4 lg:hidden">
            <h2 className="text-lg font-semibold">Menu</h2>
            <button
              onClick={() => dispatch(setSidebarOpen(false))}
              className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X size={20} />
            </button>
          </div>

          {/* Logo + Nom en haut */}
          <Link
            to="/"
            className={cn(
              'flex items-center gap-3 px-4 py-4 border-b border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50',
              sidebarCollapsed ? 'justify-center' : ''
            )}
            onClick={() => {
              // Close sidebar on mobile when clicking logo
              if (window.innerWidth < 1024) {
                dispatch(setSidebarOpen(false));
              }
            }}
          >
            <img
              src="/logo.svg"
              alt="Logo"
              className="h-8 w-8 object-contain shrink-0"
              onError={(e) => {
                // Fallback si le logo n'existe pas
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            {sidebarCollapsed ? (<>B</>) : (
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100 whitespace-nowrap">
                Base Project
              </span>
            )}
          </Link>

          {/* Menu items */}
          <nav className="flex-1 overflow-y-auto p-3">
            <ul className="space-y-1">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => {
                        // Close sidebar on mobile when clicking a link
                        if (window.innerWidth < 1024) {
                          dispatch(setSidebarOpen(false));
                        }
                      }}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700',
                        sidebarCollapsed && 'justify-center'
                      )}
                    >
                      <Icon size={20} />
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

