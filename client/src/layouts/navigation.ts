import {
  Activity,
  BarChart3,
  FileBarChart,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/types';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Matches nested routes too (e.g. /admin/users/:id). */
  matchNested?: boolean;
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

const ADMIN_NAV: NavSection[] = [
  {
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Users', to: '/admin/users', icon: Users, matchNested: true },
      { label: 'Roles', to: '/admin/roles', icon: ShieldCheck },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
      { label: 'Activity', to: '/admin/activity', icon: Activity },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Settings', to: '/admin/settings', icon: Settings },
      { label: 'Profile', to: '/admin/profile', icon: UserCircle },
    ],
  },
];

const USER_NAV: NavSection[] = [
  {
    items: [
      { label: 'Dashboard', to: '/user/dashboard', icon: LayoutDashboard },
      { label: 'Activity', to: '/user/activity', icon: Activity },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Profile', to: '/user/profile', icon: UserCircle },
      { label: 'Settings', to: '/user/settings', icon: Settings },
    ],
  },
];

const VIEWER_NAV: NavSection[] = [
  {
    items: [
      { label: 'Dashboard', to: '/viewer/dashboard', icon: LayoutDashboard },
      { label: 'Users', to: '/viewer/users', icon: Users },
      { label: 'Reports', to: '/viewer/reports', icon: FileBarChart },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Analytics', to: '/viewer/analytics', icon: BarChart3 },
      { label: 'Activity', to: '/viewer/activity', icon: Activity },
    ],
  },
  {
    label: 'Account',
    items: [{ label: 'Profile', to: '/viewer/profile', icon: UserCircle }],
  },
];

export const NAV_BY_ROLE: Record<UserRole, NavSection[]> = {
  ADMIN: ADMIN_NAV,
  USER: USER_NAV,
  VIEWER: VIEWER_NAV,
};

export const PORTAL_NAME: Record<UserRole, string> = {
  ADMIN: 'Admin Portal',
  USER: 'Member Portal',
  VIEWER: 'Viewer Portal',
};
