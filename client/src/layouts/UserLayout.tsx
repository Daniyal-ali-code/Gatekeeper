import { DashboardLayout } from './DashboardLayout';

/** Shell for `/user/*`. Access is gated by RequireRole in the router. */
export function UserLayout() {
  return <DashboardLayout basePath="/user" />;
}
