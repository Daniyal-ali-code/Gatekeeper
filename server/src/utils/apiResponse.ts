import type { Response } from 'express';
import type { PaginationMeta } from '../types';

export interface SuccessBody<T> {
  success: true;
  message?: string;
  data: T;
  pagination?: PaginationMeta;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  options: { status?: number; message?: string; pagination?: PaginationMeta } = {},
): Response<SuccessBody<T>> {
  const body: SuccessBody<T> = { success: true, data };
  if (options.message) body.message = options.message;
  if (options.pagination) body.pagination = options.pagination;
  return res.status(options.status ?? 200).json(body);
}

export function sendCreated<T>(res: Response, data: T, message?: string): Response<SuccessBody<T>> {
  return sendSuccess(res, data, { status: 201, message });
}
