import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { UserLayout } from '@/layouts/UserLayout';
import { ViewerLayout } from '@/layouts/ViewerLayout';
import { RedirectIfAuthenticated, RequireRole } from './guards';

// Route-level code splitting: the marketing pages never pull in the portal
// bundles, and each portal loads only what its role can reach.
const HomePage = lazy(() => import('@/pages/public/HomePage'));
const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const FeaturesPage = lazy(() => import('@/pages/public/FeaturesPage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));

const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminUserDetailPage = lazy(() => import('@/pages/admin/AdminUserDetailPage'));
const AdminRolesPage = lazy(() => import('@/pages/admin/AdminRolesPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));
const AnalyticsPage = lazy(() => import('@/pages/admin/AnalyticsPage'));
const ActivityPage = lazy(() => import('@/pages/admin/ActivityPage'));

const UserDashboardPage = lazy(() => import('@/pages/user/UserDashboardPage'));
const UserSettingsPage = lazy(() => import('@/pages/user/UserSettingsPage'));

const ViewerDashboardPage = lazy(() => import('@/pages/viewer/ViewerDashboardPage'));
const ViewerUsersPage = lazy(() => import('@/pages/viewer/ViewerUsersPage'));
const ViewerReportsPage = lazy(() => import('@/pages/viewer/ViewerReportsPage'));

const ProfilePage = lazy(() => import('@/pages/shared/ProfilePage'));
const MyActivityPage = lazy(() => import('@/pages/shared/MyActivityPage'));

const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));
const ForbiddenPage = lazy(() => import('@/pages/errors/ForbiddenPage'));

export function AppRoutes() {
  return (
    <Routes>
      {/* ------------------------------------------------------ Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* --------------------------------------------------- Authentication */}
      {/* Signed-in visitors are bounced to their own portal. */}
      <Route element={<RedirectIfAuthenticated />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      {/* -------------------------------------------------------- Admin portal */}
      <Route element={<RequireRole roles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="users/:id" element={<AdminUserDetailPage />} />
          <Route path="roles" element={<AdminRolesPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* --------------------------------------------------------- User portal */}
      <Route element={<RequireRole roles={['ADMIN', 'USER']} />}>
        <Route path="/user" element={<UserLayout />}>
          <Route index element={<Navigate to="/user/dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<UserSettingsPage />} />
          <Route path="activity" element={<MyActivityPage />} />
        </Route>
      </Route>

      {/* ------------------------------------------------------- Viewer portal */}
      <Route element={<RequireRole roles={['VIEWER']} />}>
        <Route path="/viewer" element={<ViewerLayout />}>
          <Route index element={<Navigate to="/viewer/dashboard" replace />} />
          <Route path="dashboard" element={<ViewerDashboardPage />} />
          <Route path="users" element={<ViewerUsersPage />} />
          <Route path="users/:id" element={<AdminUserDetailPage />} />
          <Route path="reports" element={<ViewerReportsPage />} />
          <Route path="analytics" element={<AnalyticsPage readOnlyNotice />} />
          <Route path="activity" element={<ActivityPage readOnlyNotice />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* -------------------------------------------------------------- Errors */}
      <Route path="/forbidden" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
