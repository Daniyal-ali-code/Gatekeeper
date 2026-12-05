import type { Request } from 'express';
import type { UserRole } from '../models/User';

/** Minimal, serialisable identity attached to a request by `authenticate`. */
export interface AuthenticatedActor {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedActor;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface Paginated<T> {
  items: T[];
  pagination: PaginationMeta;
}
