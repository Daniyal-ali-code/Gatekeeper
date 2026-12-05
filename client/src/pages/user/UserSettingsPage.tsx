import { Link } from 'react-router-dom';
import { Laptop, LogOut, Moon, Palette, ShieldCheck, Sun, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge } from '@/components/common/RoleBadge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ROLE_DESCRIPTION } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useThemeStore, type Theme } from '@/store/theme.store';

const THEMES: Array<{ value: Theme; label: string; description: string; Icon: typeof Sun }> = [
  { value: 'light', label: 'Light', description: 'Always use the light theme', Icon: Sun },
  { value: 'dark', label: 'Dark', description: 'Always use the dark theme', Icon: Moon },
  { value: 'system', label: 'System', description: 'Match your device setting', Icon: Laptop },
];

/**
 * Personal preferences. Distinct from the admin Settings screen, which
 * configures the application for everyone.
 */
export default function UserSettingsPage() {
  useDocumentTitle('Settings');

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const handleLogout = async (): Promise<void> => {
    await logout();
    navigate('/login', { replace: true });
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Preferences that apply to your account only." />

      {/* Appearance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Palette className="size-5" aria-hidden />
            </span>
            <div>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Your choice is saved to this browser</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {THEMES.map(({ value, label, description, Icon }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-all',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'hover:border-primary/40 hover:bg-accent',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-9 items-center justify-center rounded-lg',
                      active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <span className="text-sm font-medium">{label}</span>
                  <span className="text-xs text-muted-foreground">{description}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserCircle className="size-5" aria-hidden />
            </span>
            <div>
              <CardTitle>Account</CardTitle>
              <CardDescription>Your identity and access level</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Name</dt>
              <dd className="mt-0.5 text-sm font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Email address</dt>
              <dd className="mt-0.5 truncate text-sm font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Role</dt>
              <dd className="mt-1">
                <RoleBadge role={user.role} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Account ID</dt>
              <dd className="mt-0.5 break-all font-mono text-xs">{user._id}</dd>
            </div>
          </dl>

          <Separator />

          <Alert variant="info">
            <ShieldCheck />
            <AlertDescription>{ROLE_DESCRIPTION[user.role]}</AlertDescription>
          </Alert>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/user/profile">Edit profile</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/user/profile">Change password</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Session */}
      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>End your session on this device</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="size-4" />
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
