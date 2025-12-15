import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X, LogOut, User, PanelLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toggleSidebar, toggleSidebarCollapsed, setLanguage } from '../../store/slices/uiSlice';
import type { Language } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { useLogoutMutation } from '../../store/api/authApi';
import type { RootState } from '../../store/store';

const Header = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();

  const { user } = useSelector((state: RootState) => state.auth);
  const sidebarOpen = useSelector((state: RootState) => state.ui.sidebarOpen);
  const sidebarCollapsed = useSelector((state: RootState) => state.ui.sidebarCollapsed);
  const [logoutMutation] = useLogoutMutation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      try {
        await logoutMutation({ refresh: refreshToken }).unwrap();
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    dispatch(logout());
    setUserMenuOpen(false);
  };

  const toggleLanguage = () => {
    const newLang: Language = i18n.language === 'fr' ? 'en' : 'fr';
    i18n.changeLanguage(newLang);
    dispatch(setLanguage(newLang));
  };

  const handleSidebarToggle = () => {
    // On mobile: open/close drawer
    if (window.innerWidth < 1024) {
      dispatch(toggleSidebar());
      return;
    }
    // On desktop: collapse/expand sidebar
    dispatch(toggleSidebarCollapsed());
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <div className="flex h-16 items-center justify-between px-4">
        {/* Left: Menu toggle (mobile) and logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleSidebarToggle}
            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Toggle sidebar"
          >
            {/* Mobile: hamburger / close, Desktop: collapse icon */}
            <span className="inline lg:hidden">
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </span>
            <span className="hidden lg:inline">
              <PanelLeft size={20} className={sidebarCollapsed ? 'opacity-60' : ''} />
            </span>
          </button>
          <Link to="/" className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {t('nav.dashboard')}
          </Link>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Toggle language"
            title={i18n.language === 'fr' ? 'Switch to English' : 'Passer en français'}
          >
            {i18n.language === 'fr' ? 'FR' : 'EN'}
          </button>

          {/* Theme toggle 
          <button
            onClick={''}
            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Toggle theme"
          >
            </button>
*/}
          {/* User menu */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="User menu"
              >
                <User size={20} />
                <span className="hidden sm:inline text-sm font-medium">
                  {user.first_name || user.email}
                </span>
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 z-20">
                    <div className="py-1">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        {t('nav.profile')}
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                      >
                        <LogOut size={16} />
                        {t('common.logout')}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

