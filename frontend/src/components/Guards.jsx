import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Loading } from './UI.jsx';
import AppLayout from '../layouts/AppLayout.jsx';

export function RequireAuth({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Restoring your session" />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'donor' ? '/donor/dashboard' : '/claimer/feed'} replace />;
  return <AppLayout><Outlet /></AppLayout>;
}
