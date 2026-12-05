import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios';
import type { ApiErrorCode, ApiErrorResponse, ApiFieldError, ApiSuccessResponse } from '@/types/api';
import type { PaginationMeta } from '@/types';

/**
 * Normalised error every layer above the API client works with — components
 * never touch AxiosError directly.
 */
export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode | string;
  readonly fieldErrors: ApiFieldError[];

  constructor(message: string, status: number, code: string, fieldErrors: ApiFieldError[] = []) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
  get isForbidden(): boolean {
    return this.status === 403;
  }
  get isNotFound(): boolean {
    return this.status === 404;
  }
  get isValidation(): boolean {
    return this.status === 422 || this.fieldErrors.length > 0;
  }
  get isNetwork(): boolean {
    return this.code === 'NETWORK_ERROR';
  }
}

export const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true, // Send the httpOnly auth cookie.
  timeout: 20_000,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Registered by the auth store so a 401 can clear session state without this
 * module importing the store (which would create a cycle).
 */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

/** Endpoints where a 401 is an expected answer, not an expired session. */
function isAuthProbe(url?: string): boolean {
  if (!url) return false;
  return ['/auth/login', '/auth/register', '/auth/me', '/auth/reset-password'].some((path) =>
    url.includes(path),
  );
}

// --- Response interceptor: normalise every failure --------------------------
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    // No response at all: DNS failure, server down, CORS, or timeout.
    if (!error.response) {
      const isTimeout = error.code === 'ECONNABORTED';
      return Promise.reject(
        new ApiRequestError(
          isTimeout
            ? 'The request took too long to complete. Please try again.'
            : 'Unable to reach the server. Check your connection and try again.',
          0,
          'NETWORK_ERROR',
        ),
      );
    }

    const { status, data } = error.response;

    // Session expired or revoked — drop local state and let the router redirect.
    if (status === 401 && !isAuthProbe(error.config?.url)) {
      onUnauthorized?.();
    }

    const message =
      data?.message ??
      // Never surface a raw server/proxy error body to the user.
      (status >= 500
        ? 'Something went wrong on our end. Please try again shortly.'
        : 'The request could not be completed.');

    return Promise.reject(
      new ApiRequestError(message, status, data?.code ?? `HTTP_${status}`, data?.errors ?? []),
    );
  },
);

// --- Typed helpers ----------------------------------------------------------

/** Unwrap `{ success, data }` and return just the payload. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await api.request<ApiSuccessResponse<T>>(config);
  return response.data.data;
}

/** Unwrap a paginated list response, keeping the pagination metadata. */
export async function requestPaginated<T>(
  config: AxiosRequestConfig,
): Promise<{ items: T[]; pagination: PaginationMeta }> {
  const response = await api.request<ApiSuccessResponse<T[]>>(config);
  return {
    items: response.data.data,
    pagination:
      response.data.pagination ??
      { page: 1, limit: response.data.data.length, total: response.data.data.length, totalPages: 1, hasNextPage: false, hasPrevPage: false },
  };
}

/** Unwrap `{ success, message, data }` when the caller wants the message too. */
export async function requestWithMessage<T>(
  config: AxiosRequestConfig,
): Promise<{ data: T; message?: string }> {
  const response = await api.request<ApiSuccessResponse<T>>(config);
  return { data: response.data.data, message: response.data.message };
}

/** Turn any thrown value into a message safe to show a user. */
export function toErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof ApiRequestError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
