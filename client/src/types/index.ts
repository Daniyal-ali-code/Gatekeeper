export const USER_ROLES = ['ADMIN', 'USER', 'VIEWER'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string | null;
  location?: string;
  status: UserStatus;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ActivityAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'REGISTER'
  | 'USER_CREATED'
  | 'USER_UPDATED'
  | 'USER_DELETED'
  | 'USER_ROLE_CHANGED'
  | 'USER_ACTIVATED'
  | 'USER_DEACTIVATED'
  | 'PASSWORD_CHANGED'
  | 'PASSWORD_RESET_REQUESTED'
  | 'PASSWORD_RESET_COMPLETED'
  | 'PROFILE_UPDATED'
  | 'SETTINGS_UPDATED';

export type ActivityResource = 'AUTH' | 'USER' | 'SETTINGS' | 'SYSTEM';

/** `user` is populated on the system-wide feed and a bare id elsewhere. */
export type ActivityActor = Pick<User, '_id' | 'name' | 'email' | 'role' | 'avatar'> | string | null;

export interface ActivityLog {
  _id: string;
  user: ActivityActor;
  action: ActivityAction;
  resource: ActivityResource;
  resourceId: string | null;
  description: string;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  _id: string;
  key: string;
  appName: string;
  supportEmail: string;
  allowRegistration: boolean;
  defaultRole: 'USER' | 'VIEWER';
  maintenanceMode: boolean;
  sessionTimeoutMinutes: number;
  passwordMinLength: number;
  updatedAt: string;
}

export interface PublicSettings {
  appName: string;
  supportEmail: string;
  allowRegistration: boolean;
  maintenanceMode: boolean;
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

// --- Analytics --------------------------------------------------------------

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminCount: number;
  userCount: number;
  viewerCount: number;
  newUsersLast30Days: number;
  loginsLast7Days: number;
  activityLast24Hours: number;
}

export interface SeriesPoint {
  date: string;
  value: number;
}

export interface DashboardOverview {
  stats: DashboardStats;
  usersByRole: Array<{ role: UserRole; count: number }>;
  usersByStatus: Array<{ status: string; count: number }>;
  userGrowth: Array<{ date: string; newUsers: number; cumulative: number }>;
  loginActivity: SeriesPoint[];
  activityBreakdown: Array<{ action: string; count: number }>;
  recentUsers: User[];
  recentActivity: ActivityLog[];
}

export interface UserDashboard {
  profileCompletion: number;
  accountAgeDays: number;
  lastLogin: string | null;
  totalActions: number;
  loginCount: number;
  activityLast30Days: SeriesPoint[];
  recentActivity: ActivityLog[];
}

// --- Query parameters -------------------------------------------------------

export type UserSortField = 'name' | 'email' | 'role' | 'status' | 'createdAt' | 'lastLogin';

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | 'ALL';
  status?: UserStatus | 'ALL';
  sortBy?: UserSortField;
  sortOrder?: 'asc' | 'desc';
}

export interface ListActivityParams {
  page?: number;
  limit?: number;
  action?: ActivityAction | 'ALL';
  resource?: ActivityResource | 'ALL';
  userId?: string;
  search?: string;
}
