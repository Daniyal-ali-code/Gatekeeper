import { DashboardLayout } from './DashboardLayout';

/** Shell for `/admin/*`. Access is gated by RequireRole in the router. */
export function AdminLayout() {
  return <DashboardLayout basePath="/admin" />;
}
