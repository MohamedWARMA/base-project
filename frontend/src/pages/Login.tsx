import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../store/api/authApi';
import { setCredentials } from '../store/slices/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      const result = await login(formData).unwrap();
      dispatch(setCredentials(result));
      toast.success(t('auth.loginSuccess'));
      navigate('/');
    } catch (error: any) {
      if (error.data) {
        if (error.data.error) {
          toast.error(error.data.error);
        } else if (error.data.email) {
          setErrors({ email: error.data.email[0] });
        } else if (error.data.password) {
          setErrors({ password: error.data.password[0] });
        } else {
          toast.error(t('auth.invalidCredentials'));
        }
      } else {
        toast.error(t('auth.invalidCredentials'));
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-gray-100">
          {t('auth.loginTitle')}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            label={t('common.email')}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
            required
            autoComplete="email"
          />
          <Input
            type="password"
            label={t('common.password')}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            error={errors.password}
            required
            autoComplete="current-password"
          />
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? t('common.loading') : t('common.login')}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          {t('common.welcome')} Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 hover:underline dark:text-blue-400">
            {t('common.register')}
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default Login;

