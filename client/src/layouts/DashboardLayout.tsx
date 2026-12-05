import { Suspense, useEffect, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { FullPageLoader } from '@/components/common/FullPageLoader';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/useAuth';
import { useUiStore } from '@/store/ui.store';
import { cn } from '@/lib/utils';
import { NAV_BY_ROLE, PORTAL_NAME } from './navigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardLayoutProps {
  /** Root path of the portal, e.g. "/admin" — used to build the profile link. */
  basePath: string;
  /**
   * Optional strip rendered above the page content. Kept inside the layout
   * rather than stacked above it so it does not fight the sticky top bar or
   * the fixed sidebar.
   */
  banner?: ReactNode;
}

/**
 * Shared application shell for all three portals. The sidebar contents come
 * from the signed-in user's role, so Admin/User/Viewer differ in navigation and
 * chrome without duplicating the layout.
 */
export function DashboardLayout({ basePath, banner }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setSidebarCollapsed = useUiStore((state) => state.setSidebarCollapsed);
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  // Close the drawer on navigation so it never covers the page it opened.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, setMobileNavOpen]);

  // The guard above guarantees a user; this satisfies the type narrowing.
  if (!user) return <FullPageLoader />;

  const currentTitle =
    NAV_BY_ROLE[user.role]
      .flatMap((section) => section.items)
      .find((item) =>
        item.matchNested
          ? location.pathname.startsWith(item.to)
          : location.pathname === item.to,
      )?.label ?? PORTAL_NAME[user.role];

  const handleLogout = async (): Promise<void> => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh bg-muted/40">
        {/* Desktop sidebar — becomes a drawer below lg. */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border transition-[width] duration-200 lg:block',
            collapsed ? 'w-[72px]' : 'w-64',
          )}
        >
          <Sidebar
            user={user}
            collapsed={collapsed}
            onToggleCollapse={toggleSidebar}
            onLogout={handleLogout}
          />
        </aside>

        {/* Mobile drawer */}
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="p-0" hideClose>
            <SheetTitle className="sr-only">Portal navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Links to the pages available for your role.
            </SheetDescription>
            <Sidebar
              user={user}
              variant="mobile"
              collapsed={false}
              onNavigate={() => setMobileNavOpen(false)}
              onLogout={handleLogout}
            />
          </SheetContent>
        </Sheet>

        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col transition-[padding] duration-200',
            collapsed ? 'lg:pl-[72px]' : 'lg:pl-64',
          )}
        >
          <Topbar
            user={user}
            title={currentTitle}
            profilePath={`${basePath}/profile`}
            collapsed={collapsed}
            onExpandSidebar={() => setSidebarCollapsed(false)}
            onOpenMobileNav={() => setMobileNavOpen(true)}
            onLogout={handleLogout}
          />

          {banner}

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-[1400px]">
              <ErrorBoundary>
                <Suspense fallback={<FullPageLoader />}>
                  <Outlet />
                </Suspense>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
