import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, BarChart3, KeyRound, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Role-based access control',
    description: 'Admin, member and viewer roles enforced on every API endpoint.',
  },
  {
    icon: BarChart3,
    title: 'Live analytics',
    description: 'Dashboards aggregated straight from your database, never cached guesses.',
  },
  {
    icon: KeyRound,
    title: 'Auditable by default',
    description: 'Every sign-in, role change and deletion is written to an immutable log.',
  },
];

/** Split layout for sign-in, registration and password recovery. */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-1">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <Outlet />
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to website
        </Link>
      </div>

      {/* Brand column — decorative, hidden on small screens. */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-brand-3 lg:flex lg:flex-col lg:justify-center lg:px-14">
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:32px_32px]" />

        <div className="relative max-w-md text-primary-foreground">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">
            User administration, without the guesswork.
          </h2>
          <p className="mt-4 text-primary-foreground/80">
            A production-grade portal for managing people, permissions and everything they do.
          </p>

          <ul className="mt-10 space-y-6">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-primary-foreground/75">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
