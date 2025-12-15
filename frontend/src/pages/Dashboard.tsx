import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card';

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {t('dashboard.title')}
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          {t('dashboard.welcome')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
            Welcome
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {user?.first_name
              ? `Hello, ${user.first_name}!`
              : `Hello, ${user?.email}!`}
          </p>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
            Roles
          </h3>
          <div className="space-y-1">
            {user?.roles && user.roles.length > 0 ? (
              user.roles.map((role) => (
                <span
                  key={role.id}
                  className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded dark:bg-blue-900 dark:text-blue-200"
                >
                  {role.name}
                </span>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No roles assigned</p>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
            Permissions
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {user?.permissions?.length || 0} permissions
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

