import type { Request } from 'express';
import { Types, type FilterQuery } from 'mongoose';
import { logger } from '../config/logger';
import {
  ActivityLog,
  type ActivityAction,
  type ActivityResource,
  type IActivityLog,
} from '../models/ActivityLog';
import type { Paginated } from '../types';
import { buildPaginationMeta, escapeRegex } from '../utils/pagination';
import type { ListActivityQuery } from '../validators/activity.validator';

export interface RecordActivityInput {
  userId: string | Types.ObjectId;
  action: ActivityAction;
  resource: ActivityResource;
  description: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown> | null;
  req?: Request;
}

/** Best-effort client IP, honouring a proxy hop when `trust proxy` is enabled. */
export function resolveIpAddress(req?: Request): string | null {
  if (!req) return null;
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip ?? req.socket.remoteAddress ?? null;
}

/**
 * Writes an audit entry.
 *
 * Logging is intentionally non-fatal: a failure to record an audit row must
 * never roll back or break the business action the user actually requested.
 */
export async function recordActivity(input: RecordActivityInput): Promise<void> {
  try {
    await ActivityLog.create({
      user: new Types.ObjectId(input.userId),
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId ?? null,
      description: input.description,
      ipAddress: resolveIpAddress(input.req),
      userAgent: input.req?.headers['user-agent'] ?? null,
      metadata: input.metadata ?? null,
    });
  } catch (error) {
    logger.error('Failed to write activity log', {
      action: input.action,
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function listActivity(query: ListActivityQuery): Promise<Paginated<IActivityLog>> {
  const { page, limit, action, resource, userId, search } = query;

  const filter: FilterQuery<IActivityLog> = {};
  if (action && action !== 'ALL') filter.action = action;
  if (resource && resource !== 'ALL') filter.resource = resource;
  if (userId) filter.user = new Types.ObjectId(userId);
  if (search) filter.description = { $regex: escapeRegex(search), $options: 'i' };

  const [items, total] = await Promise.all([
    ActivityLog.find(filter)
      .populate('user', 'name email role avatar status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean({ virtuals: false }),
    ActivityLog.countDocuments(filter),
  ]);

  return {
    items: items as unknown as IActivityLog[],
    pagination: buildPaginationMeta(page, limit, total),
  };
}

export async function listRecentActivity(limit = 8): Promise<IActivityLog[]> {
  const items = await ActivityLog.find()
    .populate('user', 'name email role avatar')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return items as unknown as IActivityLog[];
}

export async function listActivityForUser(
  userId: string,
  query: { page: number; limit: number },
): Promise<Paginated<IActivityLog>> {
  const filter: FilterQuery<IActivityLog> = { user: new Types.ObjectId(userId) };

  const [items, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  return {
    items: items as unknown as IActivityLog[],
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}
