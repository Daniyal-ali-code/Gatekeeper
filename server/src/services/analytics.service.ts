import { ActivityLog } from '../models/ActivityLog';
import { User, USER_ROLES, type UserRole } from '../models/User';
import { listRecentActivity } from './activity.service';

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
  recentUsers: Array<Record<string, unknown>>;
  recentActivity: Array<Record<string, unknown>>;
}

function startOfDayUtc(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Produce a dense, gap-free daily series. Mongo's `$group` only returns days
 * that have documents; charts need every day in the window represented.
 */
function densifyDailySeries(
  buckets: Array<{ _id: string; count: number }>,
  days: number,
): SeriesPoint[] {
  const counts = new Map(buckets.map((bucket) => [bucket._id, bucket.count]));
  const today = startOfDayUtc(new Date());
  const series: SeriesPoint[] = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - offset);
    const key = toIsoDate(day);
    series.push({ date: key, value: counts.get(key) ?? 0 });
  }

  return series;
}

const DAY_GROUP_ID = {
  $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' },
} as const;

export async function getDashboardOverview(days = 30): Promise<DashboardOverview> {
  const now = new Date();
  const windowStart = new Date(startOfDayUtc(now));
  windowStart.setUTCDate(windowStart.getUTCDate() - (days - 1));

  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const loginWindowStart = new Date(startOfDayUtc(now));
  loginWindowStart.setUTCDate(loginWindowStart.getUTCDate() - 13); // 14-day login chart

  const [
    totalUsers,
    activeUsers,
    inactiveUsers,
    roleBuckets,
    newUsersLast30Days,
    loginsLast7Days,
    activityLast24Hours,
    growthBuckets,
    usersBeforeWindow,
    loginBuckets,
    actionBuckets,
    recentUsers,
    recentActivity,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: 'ACTIVE' }),
    User.countDocuments({ status: 'INACTIVE' }),
    User.aggregate<{ _id: UserRole; count: number }>([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    ActivityLog.countDocuments({ action: 'LOGIN', createdAt: { $gte: sevenDaysAgo } }),
    ActivityLog.countDocuments({ createdAt: { $gte: oneDayAgo } }),
    User.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: windowStart } } },
      { $group: { _id: DAY_GROUP_ID, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.countDocuments({ createdAt: { $lt: windowStart } }),
    ActivityLog.aggregate<{ _id: string; count: number }>([
      { $match: { action: 'LOGIN', createdAt: { $gte: loginWindowStart } } },
      { $group: { _id: DAY_GROUP_ID, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    ActivityLog.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    User.find().sort({ createdAt: -1 }).limit(5).lean(),
    listRecentActivity(8),
  ]);

  const roleCounts = new Map(roleBuckets.map((bucket) => [bucket._id, bucket.count]));

  // Growth is cumulative: seed the running total with everyone who already
  // existed before the window opened.
  let cumulative = usersBeforeWindow;
  const userGrowth = densifyDailySeries(growthBuckets, days).map((point) => {
    cumulative += point.value;
    return { date: point.date, newUsers: point.value, cumulative };
  });

  return {
    stats: {
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminCount: roleCounts.get('ADMIN') ?? 0,
      userCount: roleCounts.get('USER') ?? 0,
      viewerCount: roleCounts.get('VIEWER') ?? 0,
      newUsersLast30Days,
      loginsLast7Days,
      activityLast24Hours,
    },
    usersByRole: USER_ROLES.map((role) => ({ role, count: roleCounts.get(role) ?? 0 })),
    usersByStatus: [
      { status: 'ACTIVE', count: activeUsers },
      { status: 'INACTIVE', count: inactiveUsers },
    ],
    userGrowth,
    loginActivity: densifyDailySeries(loginBuckets, 14),
    activityBreakdown: actionBuckets.map((bucket) => ({ action: bucket._id, count: bucket.count })),
    recentUsers: recentUsers as unknown as Array<Record<string, unknown>>,
    recentActivity: recentActivity as unknown as Array<Record<string, unknown>>,
  };
}

export interface UserDashboard {
  profileCompletion: number;
  accountAgeDays: number;
  lastLogin: Date | null;
  totalActions: number;
  loginCount: number;
  activityLast30Days: SeriesPoint[];
  recentActivity: Array<Record<string, unknown>>;
}

export async function getUserDashboard(userId: string): Promise<UserDashboard> {
  const user = await User.findById(userId).lean();
  if (!user) {
    throw new Error('User not found');
  }

  const thirtyDaysAgo = new Date(startOfDayUtc(new Date()));
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29);

  const [totalActions, loginCount, dailyBuckets, recentActivity] = await Promise.all([
    ActivityLog.countDocuments({ user: user._id }),
    ActivityLog.countDocuments({ user: user._id, action: 'LOGIN' }),
    ActivityLog.aggregate<{ _id: string; count: number }>([
      { $match: { user: user._id, createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: DAY_GROUP_ID, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    ActivityLog.find({ user: user._id }).sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  // A simple, honest completeness score over the fields a user can fill in.
  const completionFields = [Boolean(user.name), Boolean(user.email), Boolean(user.avatar)];
  const profileCompletion = Math.round(
    (completionFields.filter(Boolean).length / completionFields.length) * 100,
  );

  const accountAgeDays = Math.max(
    0,
    Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (24 * 60 * 60 * 1000)),
  );

  return {
    profileCompletion,
    accountAgeDays,
    lastLogin: user.lastLogin ?? null,
    totalActions,
    loginCount,
    activityLast30Days: densifyDailySeries(dailyBuckets, 30),
    recentActivity: recentActivity as unknown as Array<Record<string, unknown>>,
  };
}
