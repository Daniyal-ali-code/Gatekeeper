import type { Request } from 'express';
import type { FilterQuery, SortOrder } from 'mongoose';
import { User, type IUser } from '../models/User';
import type { AuthenticatedActor, Paginated } from '../types';
import { ApiError } from '../utils/ApiError';
import { buildPaginationMeta, escapeRegex } from '../utils/pagination';
import type { CreateUserInput, ListUsersQuery, UpdateUserInput } from '../validators/user.validator';
import { recordActivity } from './activity.service';

/**
 * Guard rail: the system must always retain at least one *active* admin,
 * otherwise the portal can be permanently locked out.
 */
async function assertNotLastActiveAdmin(user: IUser, action: string): Promise<void> {
  if (user.role !== 'ADMIN' || user.status !== 'ACTIVE') return;

  const activeAdmins = await User.countDocuments({ role: 'ADMIN', status: 'ACTIVE' });
  if (activeAdmins <= 1) {
    throw ApiError.badRequest(
      `Cannot ${action} the last active administrator. Promote another user to admin first.`,
    );
  }
}

export async function listUsers(query: ListUsersQuery): Promise<Paginated<IUser>> {
  const { page, limit, search, role, status, sortBy, sortOrder } = query;

  const filter: FilterQuery<IUser> = {};
  if (role && role !== 'ALL') filter.role = role;
  if (status && status !== 'ALL') filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const sort: Record<string, SortOrder> = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  // Stable tiebreaker so pagination never repeats or drops a row.
  if (sortBy !== 'createdAt') sort.createdAt = -1;

  const [items, total] = await Promise.all([
    User.find(filter)
      // `select: false` on the schema already hides these; the explicit
      // projection makes it impossible to leak them by changing the schema.
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    items: items as unknown as IUser[],
    pagination: buildPaginationMeta(page, limit, total),
  };
}

export async function getUserById(id: string): Promise<IUser> {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found.');
  return user;
}

export async function createUser(
  input: CreateUserInput,
  actor: AuthenticatedActor,
  req: Request,
): Promise<IUser> {
  const existing = await User.findOne({ email: input.email });
  if (existing) throw ApiError.conflict('A user with this email address already exists.');

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role,
    status: input.status,
    avatar: input.avatar || null,
    location: input.location || '',
  });

  await recordActivity({
    userId: actor.id,
    action: 'USER_CREATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    description: `${actor.name} created user ${user.name} (${user.email}) with role ${user.role}`,
    metadata: { role: user.role, status: user.status },
    req,
  });

  return user;
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  actor: AuthenticatedActor,
  req: Request,
): Promise<IUser> {
  const user = await User.findById(id).select('+password +tokenVersion');
  if (!user) throw ApiError.notFound('User not found.');

  if (input.email && input.email !== user.email) {
    const duplicate = await User.findOne({ email: input.email, _id: { $ne: user._id } });
    if (duplicate) throw ApiError.conflict('A user with this email address already exists.');
  }

  const demotingSelf = actor.id === user._id.toString() && input.role && input.role !== 'ADMIN';
  const deactivatingSelf = actor.id === user._id.toString() && input.status === 'INACTIVE';
  if (demotingSelf) throw ApiError.badRequest('You cannot change your own role.');
  if (deactivatingSelf) throw ApiError.badRequest('You cannot deactivate your own account.');

  if ((input.role && input.role !== 'ADMIN') || input.status === 'INACTIVE') {
    await assertNotLastActiveAdmin(user, 'demote or deactivate');
  }

  const previous = { role: user.role, status: user.status };

  if (input.name !== undefined) user.name = input.name;
  if (input.email !== undefined) user.email = input.email;
  if (input.role !== undefined) user.role = input.role;
  if (input.status !== undefined) user.status = input.status;
  if (input.avatar !== undefined) user.avatar = input.avatar || null;
  if (input.location !== undefined) user.location = input.location;
  if (input.password !== undefined) {
    user.password = input.password;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  }

  await user.save();

  await recordActivity({
    userId: actor.id,
    action: 'USER_UPDATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    description: `${actor.name} updated user ${user.name} (${user.email})`,
    metadata: { changed: Object.keys(input), previous },
    req,
  });

  user.password = '';
  return user;
}

export async function deleteUser(
  id: string,
  actor: AuthenticatedActor,
  req: Request,
): Promise<void> {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found.');

  if (user._id.toString() === actor.id) {
    throw ApiError.badRequest('You cannot delete your own account.');
  }

  await assertNotLastActiveAdmin(user, 'delete');
  await user.deleteOne();

  await recordActivity({
    userId: actor.id,
    action: 'USER_DELETED',
    resource: 'USER',
    resourceId: id,
    description: `${actor.name} deleted user ${user.name} (${user.email})`,
    metadata: { role: user.role },
    req,
  });
}

export async function updateUserStatus(
  id: string,
  status: 'ACTIVE' | 'INACTIVE',
  actor: AuthenticatedActor,
  req: Request,
): Promise<IUser> {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found.');

  if (user._id.toString() === actor.id) {
    throw ApiError.badRequest('You cannot change your own account status.');
  }
  if (status === 'INACTIVE') await assertNotLastActiveAdmin(user, 'deactivate');

  if (user.status === status) return user; // No-op — don't spam the audit log.

  user.status = status;
  await user.save();

  await recordActivity({
    userId: actor.id,
    action: status === 'ACTIVE' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    description: `${actor.name} ${status === 'ACTIVE' ? 'activated' : 'deactivated'} ${user.name}`,
    metadata: { status },
    req,
  });

  return user;
}

export async function updateUserRole(
  id: string,
  role: 'ADMIN' | 'USER' | 'VIEWER',
  actor: AuthenticatedActor,
  req: Request,
): Promise<IUser> {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found.');

  if (user._id.toString() === actor.id) {
    throw ApiError.badRequest('You cannot change your own role.');
  }
  if (role !== 'ADMIN') await assertNotLastActiveAdmin(user, 'demote');

  if (user.role === role) return user;

  const previousRole = user.role;
  user.role = role;
  await user.save();

  await recordActivity({
    userId: actor.id,
    action: 'USER_ROLE_CHANGED',
    resource: 'USER',
    resourceId: user._id.toString(),
    description: `${actor.name} changed ${user.name}'s role from ${previousRole} to ${role}`,
    metadata: { from: previousRole, to: role },
    req,
  });

  return user;
}
