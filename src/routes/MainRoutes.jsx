import { lazy } from 'react';
import { Navigate } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import { useAuth } from 'contexts/AuthContext';

const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));
const TransactionsPage = Loadable(lazy(() => import('pages/transactions')));
const BalancePage = Loadable(lazy(() => import('pages/balance')));
const SettingsPage = Loadable(lazy(() => import('pages/settings')));

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

const MainRoutes = {
  path: '/',
  element: (
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  ),
  children: [
    { index: true, element: <Navigate to="/default" replace /> },
    { path: 'default', element: <DashboardDefault /> },
    { path: 'transactions', element: <TransactionsPage /> },
    { path: 'balance', element: <BalancePage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: '*', element: <Navigate to="/default" replace /> }
  ]
};

export default MainRoutes;
