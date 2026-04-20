import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { getToken, getUser } from '../lib/storage';

/**
 * Protects routes by checking if a token and user exist.
 * If not, redirects to the login page.
 */
export function AuthGuard() {
  const token = getToken();
  const user = getUser();
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    // A user is "Auth-Safe" if they have a token OR if they are a Guest
    const isGuest = user?.id === 'guest';
    
    if ((token && user) || isGuest) {
      setIsAuth(true);
    } else {
      setIsAuth(false);
    }
  }, [token, user]);

  if (isAuth === null) return null; // Or a loading spinner

  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
}
