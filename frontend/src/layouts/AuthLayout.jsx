import { Outlet, Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const AuthLayout = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/espace" replace />;
  }

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      backgroundColor: 'var(--surface-ground)',
      boxSizing: 'border-box'
    }}>
      <Outlet />
    </div>
  );
};

export default AuthLayout;
