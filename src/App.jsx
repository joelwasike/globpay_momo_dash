import { RouterProvider } from 'react-router-dom';

// project imports
import router from 'routes';
import ThemeCustomization from 'themes';
import { AuthProvider } from 'contexts/AuthContext';
import ErrorBoundary from 'components/ErrorBoundary';
import ScrollTop from 'components/ScrollTop';

// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

function RouterWrapper() {
  return (
    <ScrollTop>
      <RouterProvider router={router} />
    </ScrollTop>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeCustomization>
        <AuthProvider>
          <RouterWrapper />
        </AuthProvider>
      </ThemeCustomization>
    </ErrorBoundary>
  );
}
