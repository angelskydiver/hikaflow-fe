import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';

const ProtectedRoute = ({ children, requireAuth = true }) => {
  const { isAuthenticated, initializeAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const initialize = async () => {
      try {
        await initializeAuth();
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, [initializeAuth]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-spotify-black via-whatsapp-gray to-spotify-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-whatsapp-primaryGreen mx-auto"></div>
          <p className="text-spotify-gray-100 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  // Check localStorage for token as fallback
  const hasTokenInStorage = localStorage.getItem('access_token');
  const hasUserInStorage = localStorage.getItem('userData');

  const userIsAuthenticated =
    isAuthenticated || (hasTokenInStorage && hasUserInStorage);

  if (requireAuth) {
    // Route requires authentication
    if (!userIsAuthenticated) {
      // Redirect to login page, save the attempted location
      return <Navigate to="/auth/login" state={{ from: location }} replace />;
    }
  } else {
    // Route doesn't require authentication (login, register pages)
    if (userIsAuthenticated) {
      // User is authenticated, redirect to dashboard
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
