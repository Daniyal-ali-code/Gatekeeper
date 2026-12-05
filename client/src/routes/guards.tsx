import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageLoader } from '@/components/common/FullPageLoader';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME } from '@/lib/constants';
import type { UserRole } from '@/types';

/**
 * Route guards are a UX layer only. They keep people out of screens they
 * cannot use — they are NOT the security boundary. Every protected API call is
 * independently authorised on the server, so bypassing these guards in the
 * browser gains nothing.
 */

/** Requires any authenticated session. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  // Wait for the session probe before deciding — otherwise a hard refresh on a
  // protected page would bounce the user to /login every time.
  if (isInitializing) return <FullPageLoader label="Restoring your session…" />;

  if (!isAuthenticated) {
    // Remember where they were headed so login can return them there.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

/** Requires an authenticated session with one of the given roles. */
export function RequireRole({ roles, children }: { roles: UserRole[]; children?: ReactNode }) {
  const { isAuthenticated, isInitializing, role } = useAuth();
  const location = useLocation();

  if (isInitializing) return <FullPageLoader label="Checking your permissions…" />;

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!roles.includes(role)) {
    // Send them to the portal they *can* use rather than a dead end.
    return <Navigate to="/forbidden" state={{ from: location }} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

/**
 * Keeps signed-in users off /login and /register — they get their own portal
 * instead of a form they no longer need.
 */
export function RedirectIfAuthenticated({ children }: { children?: ReactNode }) {
  const { isAuthenticated, isInitializing, role } = useAuth();

  if (isInitializing) return <FullPageLoader />;
  if (isAuthenticated && role) return <Navigate to={ROLE_HOME[role]} replace />;

  return children ? <>{children}</> : <Outlet />;
}
