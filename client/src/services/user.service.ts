import { request, requestPaginated, requestWithMessage } from './api';
import type { ListUsersParams, Paginated, User, UserRole, UserStatus } from '@/types';

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string | null;
  location?: string;
}

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, 'password'>> & {
  password?: string;
};

export const userService = {
  list(params: ListUsersParams = {}): Promise<Paginated<User>> {
    return requestPaginated<User>({ url: '/users', method: 'GET', params });
  },

  getById(id: string) {
    return request<{ user: User }>({ url: `/users/${id}`, method: 'GET' });
  },

  create(payload: CreateUserPayload) {
    return requestWithMessage<{ user: User }>({ url: '/users', method: 'POST', data: payload });
  },

  update(id: string, payload: UpdateUserPayload) {
    return requestWithMessage<{ user: User }>({
      url: `/users/${id}`,
      method: 'PATCH',
      data: payload,
    });
  },

  remove(id: string) {
    return requestWithMessage<null>({ url: `/users/${id}`, method: 'DELETE' });
  },

  setStatus(id: string, status: UserStatus) {
    return requestWithMessage<{ user: User }>({
      url: `/users/${id}/status`,
      method: 'PATCH',
      data: { status },
    });
  },

  setRole(id: string, role: UserRole) {
    return requestWithMessage<{ user: User }>({
      url: `/users/${id}/role`,
      method: 'PATCH',
      data: { role },
    });
  },
};
