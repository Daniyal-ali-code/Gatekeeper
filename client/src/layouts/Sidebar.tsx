import { NavLink } from 'react-router-dom';
import { ChevronLeft, LogOut } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { RoleBadge } from '@/components/common/RoleBadge';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { User } from '@/types';
import { NAV_BY_ROLE, PORTAL_NAME, type NavItem } from './navigation';

interface SidebarProps {
  user: User;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  /** Closes the mobile drawer after a navigation. */
  onNavigate?: () => void;
  onLogout: () => void;
  /** The drawer always renders expanded, regardless of the desktop setting. */
  variant?: 'desktop' | 'mobile';
}

function NavRow({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { icon: Icon, label, to, matchNested } = item;

  const link = (
    <NavLink
      to={to}
      end={!matchNested}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
          'hover:bg-sidebar-accent hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isActive
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground',
          collapsed && 'justify-center px-2',
        )
      }
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
      {!collapsed && <span className="truncate">{label}</span>}
      {collapsed && <span className="sr-only">{label}</span>}
    </NavLink>
  );

  // Collapsed rail relies on tooltips to keep the labels discoverable.
  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({
  user,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onLogout,
  variant = 'desktop',
}: SidebarProps) {
  // The mobile drawer has room for labels, so it never renders collapsed.
  const isCollapsed = variant === 'mobile' ? false : collapsed;
  const sections = NAV_BY_ROLE[user.role];

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-sidebar-border px-4',
          isCollapsed ? 'justify-center px-2' : 'justify-between',
        )}
      >
        <Logo compact={isCollapsed} />
        {!isCollapsed && onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="size-4" />
          </Button>
        )}
      </div>

      {!isCollapsed && (
        <div className="px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {PORTAL_NAME[user.role]}
          </p>
        </div>
      )}

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4" aria-label="Portal navigation">
        {sections.map((section, index) => (
          <div key={section.label ?? index} className="space-y-1">
            {section.label && !isCollapsed && (
              <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                {section.label}
              </p>
            )}
            {section.label && isCollapsed && <Separator className="my-2" />}
            {section.items.map((item) => (
              <NavRow key={item.to} item={item} collapsed={isCollapsed} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <UserAvatar name={user.name} avatar={user.avatar} className="size-8" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" onClick={onLogout} aria-label="Sign out">
                  <LogOut className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Sign out</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <UserAvatar name={user.name} avatar={user.avatar} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <RoleBadge role={user.role} />
            <Button variant="outline" size="sm" className="w-full" onClick={onLogout}>
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
