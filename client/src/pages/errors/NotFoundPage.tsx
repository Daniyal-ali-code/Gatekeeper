import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ROLE_HOME } from '@/lib/constants';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const portalHref = isAuthenticated && role ? ROLE_HOME[role] : null;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="size-8" aria-hidden />
      </span>

      <p className="mt-8 text-6xl font-extrabold tracking-tight text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">This page does not exist</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The link may be broken, or the page may have been moved. Check the address and try again.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="size-4" />
          Go back
        </Button>
        <Button asChild>
          <Link to={portalHref ?? '/'}>
            <Home className="size-4" />
            {portalHref ? 'Go to your portal' : 'Back to home'}
          </Link>
        </Button>
      </div>
    </div>
  );
}
