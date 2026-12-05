import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, ShieldAlert } from 'lucide-react';
import { RoleBadge } from '@/components/common/RoleBadge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ROLE_DESCRIPTION, ROLE_HOME } from '@/lib/constants';

/**
 * Shown when an authenticated user reaches a route their role does not cover —
 * e.g. a member opening /admin/users. The equivalent API call is separately
 * rejected with 403 by the server.
 */
export default function ForbiddenPage() {
  useDocumentTitle('Access denied');

  const navigate = useNavigate();
  const location = useLocation();
  const { user, role } = useAuth();

  const attemptedPath = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
  const portalHref = role ? ROLE_HOME[role] : '/login';

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-8" aria-hidden />
      </span>

      <p className="mt-8 text-6xl font-extrabold tracking-tight text-destructive">403</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Access denied</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        {attemptedPath ? (
          <>
            Your role does not have access to{' '}
            <span className="font-mono text-sm text-foreground">{attemptedPath}</span>.
          </>
        ) : (
          'Your role does not have access to this area.'
        )}
      </p>

      {user && role && (
        <Alert variant="info" className="mt-8 max-w-md text-left">
          <ShieldAlert />
          <AlertDescription className="space-y-2">
            <span className="flex items-center gap-2">
              You are signed in as <RoleBadge role={role} />
            </span>
            <span className="block text-xs">{ROLE_DESCRIPTION[role]}</span>
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="size-4" />
          Go back
        </Button>
        <Button asChild>
          <Link to={portalHref}>
            <Home className="size-4" />
            Go to your portal
          </Link>
        </Button>
      </div>
    </div>
  );
}
