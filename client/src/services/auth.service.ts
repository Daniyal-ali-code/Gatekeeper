import { request, requestWithMessage } from './api';
import type { User } from '@/types';

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterPayload extends Credentials {
  name: string;
  confirmPassword?: string;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export const authService = {
  register(payload: RegisterPayload) {
    return requestWithMessage<AuthPayload>({ url: '/auth/register', method: 'POST', data: payload });
  },

  login(payload: Credentials) {
    return requestWithMessage<AuthPayload>({ url: '/auth/login', method: 'POST', data: payload });
  },

  logout() {
    return request<null>({ url: '/auth/logout', method: 'POST' });
  },

  me() {
    return request<{ user: User }>({ url: '/auth/me', method: 'GET' });
  },

  updateProfile(payload: { name?: string; avatar?: string | null }) {
    return requestWithMessage<{ user: User }>({
      url: '/auth/profile',
      method: 'PATCH',
      data: payload,
    });
  },

  changePassword(payload: { currentPassword: string; newPassword: string; confirmPassword?: string }) {
    return requestWithMessage<null>({
      url: '/auth/change-password',
      method: 'POST',
      data: payload,
    });
  },

  forgotPassword(email: string) {
    // `devResetToken` is only returned outside production, where no mail
    // provider is wired up — it lets the reset flow be walked end to end.
    return requestWithMessage<{ devResetToken?: string }>({
      url: '/auth/forgot-password',
      method: 'POST',
      data: { email },
    });
  },

  resetPassword(payload: { token: string; password: string; confirmPassword?: string }) {
    return requestWithMessage<null>({ url: '/auth/reset-password', method: 'POST', data: payload });
  },
};
