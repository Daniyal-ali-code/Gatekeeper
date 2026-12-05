import { Eye } from 'lucide-react';
import { DashboardLayout } from './DashboardLayout';

/**
 * Shell for `/viewer/*`. Identical to the other portals apart from a standing
 * read-only notice — every mutation control is hidden here, and the server
 * rejects mutating requests from this role regardless.
 */
export function ViewerLayout() {
  return (
    <DashboardLayout
      basePath="/viewer"
      banner={
        <div className="flex items-center justify-center gap-2 border-b border-brand-2/30 bg-brand-2/10 px-4 py-2 text-center text-xs font-medium text-brand-2">
          <Eye className="size-3.5 shrink-0" aria-hidden />
          <span>Read-only access — you can view data but cannot make changes.</span>
        </div>
      }
    />
  );
}
