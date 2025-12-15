import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import { useGetProfileQuery } from './store/api/userApi';
import { setUser } from './store/slices/authSlice';
import Layout from './components/layout/Layout';
import PrivateRoute from './components/routes/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import './i18n/config';

// Component to initialize user data
const AppContent = () => {

  const accessToken = localStorage.getItem('access_token');
  const { data: user, isSuccess } = useGetProfileQuery(undefined, {
    skip: !accessToken,
  });

  useEffect(() => {
    if (isSuccess && user) {
      store.dispatch(setUser(user));
    }
  }, [isSuccess, user]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
        <Toaster position="top-right" />
      </BrowserRouter>
    </Provider>
  );
}

export default App;
