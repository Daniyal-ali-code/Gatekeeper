import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types';

/**
 * Convenience view over the auth store, plus the derived permission flags the
 * UI uses to hide actions a role cannot perform.
 *
 * These flags are a UX affordance only — the server independently enforces
 * every one of them.
 */
export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitializing = useAuthStore((state) => state.isInitializing);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const logout = useAuthStore((state) => state.logout);
  const setUser = useAuthStore((state) => state.setUser);

  const role: UserRole | null = user?.role ?? null;

  return {
    user,
    role,
    isAuthenticated,
    isInitializing,
    login,
    register,
    logout,
    setUser,

    isAdmin: role === 'ADMIN',
    isUser: role === 'USER',
    isViewer: role === 'VIEWER',

    /** Admins mutate; viewers are read-only; members touch only themselves. */
    canManageUsers: role === 'ADMIN',
    canViewAllUsers: role === 'ADMIN' || role === 'VIEWER',
    canViewAnalytics: role === 'ADMIN' || role === 'VIEWER',
    canViewAuditLog: role === 'ADMIN' || role === 'VIEWER',
    canEditSettings: role === 'ADMIN',
    isReadOnly: role === 'VIEWER',

    hasRole: (...roles: UserRole[]) => role !== null && roles.includes(role),
  };
}
