import { Link } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, PanelLeftOpen, UserCircle } from 'lucide-react';
import { RoleBadge } from '@/components/common/RoleBadge';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User } from '@/types';

interface TopbarProps {
  user: User;
  title: string;
  /** Route to the profile page for the active portal. */
  profilePath: string;
  collapsed: boolean;
  onExpandSidebar: () => void;
  onOpenMobileNav: () => void;
  onLogout: () => void;
}

export function Topbar({
  user,
  title,
  profilePath,
  collapsed,
  onExpandSidebar,
  onOpenMobileNav,
  onLogout,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
      >
        <Menu className="size-5" />
      </Button>

      {collapsed && (
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          onClick={onExpandSidebar}
          aria-label="Expand sidebar"
        >
          <PanelLeftOpen className="size-5" />
        </Button>
      )}

      <h2 className="min-w-0 flex-1 truncate text-base font-semibold sm:text-lg">{title}</h2>

      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
          <Link to="/" aria-label="Open the public website" title="Public website">
            <ExternalLink className="size-[18px]" />
          </Link>
        </Button>

        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="ml-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label="Open account menu"
            >
              <UserAvatar name={user.name} avatar={user.avatar} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              <RoleBadge role={user.role} className="mt-2" />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to={profilePath}>
                <UserCircle className="size-4" />
                Your profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/">
                <ExternalLink className="size-4" />
                Public website
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={onLogout}>
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
