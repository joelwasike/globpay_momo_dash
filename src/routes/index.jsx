import { createBrowserRouter, useRouteError } from 'react-router-dom';
import { lazy } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

// project imports
import MainRoutes from './MainRoutes';
import Loadable from 'components/Loadable';

// render - login
const Login = Loadable(lazy(() => import('pages/authentication/Login')));

// Basename: works when app is served at / or /dashboard/
function getBasename() {
  if (typeof window === 'undefined') return '';
  const env = import.meta.env.VITE_APP_BASE_NAME;
  if (env) return env;
  const p = window.location.pathname;
  if (p === '/dashboard' || p.startsWith('/dashboard/')) return '/dashboard';
  return '';
}

function RouteErrorFallback() {
  const error = useRouteError();
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 3, bgcolor: 'grey.50' }}>
      <Typography variant="h6" color="error" gutterBottom>Page error</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{error?.message || String(error)}</Typography>
      <Button variant="contained" onClick={() => window.location.reload()}>Reload</Button>
    </Box>
  );
}

// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter(
  [
    {
      path: '/login',
      element: <Login />,
      errorElement: <RouteErrorFallback />
    },
    {
      ...MainRoutes,
      errorElement: <RouteErrorFallback />
    }
  ],
  { basename: getBasename() }
);

export default router;
