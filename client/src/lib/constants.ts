import type { ActivityAction, UserRole, UserStatus } from '@/types';

/** Landing route for each role — used after login and by role guards. */
export const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: '/admin/dashboard',
  USER: '/user/dashboard',
  VIEWER: '/viewer/dashboard',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: 'Administrator',
  USER: 'Member',
  VIEWER: 'Viewer',
};

export const ROLE_DESCRIPTION: Record<UserRole, string> = {
  ADMIN: 'Full access to every portal, user record, setting and audit log.',
  USER: 'Access to the member portal, their own profile, data and activity.',
  VIEWER: 'Read-only access to dashboards, users, reports, analytics and activity.',
};

export const STATUS_LABEL: Record<UserStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
};

/** Human-readable labels for audit log actions. */
export const ACTION_LABEL: Record<ActivityAction, string> = {
  LOGIN: 'Signed in',
  LOGOUT: 'Signed out',
  REGISTER: 'Registered',
  USER_CREATED: 'User created',
  USER_UPDATED: 'User updated',
  USER_DELETED: 'User deleted',
  USER_ROLE_CHANGED: 'Role changed',
  USER_ACTIVATED: 'User activated',
  USER_DEACTIVATED: 'User deactivated',
  PASSWORD_CHANGED: 'Password changed',
  PASSWORD_RESET_REQUESTED: 'Password reset requested',
  PASSWORD_RESET_COMPLETED: 'Password reset completed',
  PROFILE_UPDATED: 'Profile updated',
  SETTINGS_UPDATED: 'Settings updated',
};

export const ACTIVITY_ACTIONS: ActivityAction[] = Object.keys(ACTION_LABEL) as ActivityAction[];

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 10;

/**
 * The permission matrix the UI renders on the Roles screen. It mirrors the
 * middleware on the server — the server remains the enforcement point.
 */
export interface PermissionRow {
  capability: string;
  description: string;
  roles: Record<UserRole, boolean>;
}

export const PERMISSION_MATRIX: PermissionRow[] = [
  {
    capability: 'View dashboard',
    description: 'Access a role-appropriate dashboard.',
    roles: { ADMIN: true, USER: true, VIEWER: true },
  },
  {
    capability: 'View all users',
    description: 'GET /users — browse the full user directory.',
    roles: { ADMIN: true, USER: false, VIEWER: true },
  },
  {
    capability: 'View own profile',
    description: 'GET /users/:id restricted to the caller’s own record.',
    roles: { ADMIN: true, USER: true, VIEWER: true },
  },
  {
    capability: 'Create users',
    description: 'POST /users — add a new account.',
    roles: { ADMIN: true, USER: false, VIEWER: false },
  },
  {
    capability: 'Edit users',
    description: 'PATCH /users/:id — change name, email or avatar.',
    roles: { ADMIN: true, USER: false, VIEWER: false },
  },
  {
    capability: 'Delete users',
    description: 'DELETE /users/:id — permanently remove an account.',
    roles: { ADMIN: true, USER: false, VIEWER: false },
  },
  {
    capability: 'Change roles',
    description: 'PATCH /users/:id/role — promote or demote an account.',
    roles: { ADMIN: true, USER: false, VIEWER: false },
  },
  {
    capability: 'Activate / deactivate',
    description: 'PATCH /users/:id/status — suspend or restore access.',
    roles: { ADMIN: true, USER: false, VIEWER: false },
  },
  {
    capability: 'View analytics',
    description: 'GET /analytics/overview — organisation-wide metrics.',
    roles: { ADMIN: true, USER: false, VIEWER: true },
  },
  {
    capability: 'View audit log',
    description: 'GET /activity — the system-wide activity feed.',
    roles: { ADMIN: true, USER: false, VIEWER: true },
  },
  {
    capability: 'View own activity',
    description: 'GET /activity/me — the caller’s own history.',
    roles: { ADMIN: true, USER: true, VIEWER: true },
  },
  {
    capability: 'Read settings',
    description: 'GET /settings — inspect application configuration.',
    roles: { ADMIN: true, USER: false, VIEWER: true },
  },
  {
    capability: 'Change settings',
    description: 'PATCH /settings — modify application configuration.',
    roles: { ADMIN: true, USER: false, VIEWER: false },
  },
];
