import { create } from 'zustand';
import { authService, type Credentials, type RegisterPayload } from '@/services/auth.service';
import { setUnauthorizedHandler, tokenStorage } from '@/services/api';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  /** True until the initial session probe resolves — gates route guards. */
  isInitializing: boolean;
  isAuthenticated: boolean;

  initialize: () => Promise<void>;
  login: (credentials: Credentials) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  /** Replace the cached user after a profile or settings change. */
  setUser: (user: User) => void;
  clearSession: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitializing: true,
  isAuthenticated: false,

  /**
   * Restores the session on boot. The httpOnly cookie is the source of truth,
   * so this always asks the server rather than trusting anything local.
   */
  initialize: async () => {
    try {
      const { user } = await authService.me();
      set({ user, isAuthenticated: true });
    } catch {
      // No session, expired, or deactivated — all mean "signed out".
      tokenStorage.clear();
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isInitializing: false });
    }
  },

  login: async (credentials) => {
    const { data } = await authService.login(credentials);
    tokenStorage.set(data.token);
    set({ user: data.user, isAuthenticated: true, isInitializing: false });
    return data.user;
  },

  register: async (payload) => {
    const { data } = await authService.register(payload);
    tokenStorage.set(data.token);
    set({ user: data.user, isAuthenticated: true, isInitializing: false });
    return data.user;
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Even if the server call fails, clear locally so the user is signed out.
    } finally {
      get().clearSession();
    }
  },

  setUser: (user) => set({ user, isAuthenticated: true }),

  clearSession: () => {
    tokenStorage.clear();
    set({ user: null, isAuthenticated: false, isInitializing: false });
  },

  hasRole: (...roles) => {
    const role = get().user?.role;
    return role !== undefined && roles.includes(role);
  },
}));

// A 401 from any request drops the session so guards redirect to /login.
setUnauthorizedHandler(() => {
  useAuthStore.getState().clearSession();
});
