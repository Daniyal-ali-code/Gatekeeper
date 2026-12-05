import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  Eye,
  Fingerprint,
  KeyRound,
  Quote,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ROLE_HOME } from '@/lib/constants';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Role-based access control',
    description:
      'Three first-class roles — admin, member and viewer — enforced by middleware on every single endpoint, not just hidden in the UI.',
  },
  {
    icon: Users,
    title: 'Complete user management',
    description:
      'Search, filter, sort and paginate your directory. Create, edit, promote, suspend or remove accounts with confirmation on every destructive step.',
  },
  {
    icon: BarChart3,
    title: 'Analytics from your data',
    description:
      'Growth, sign-in trends and role distribution aggregated live from MongoDB. No cached snapshots, no hard-coded figures.',
  },
  {
    icon: Activity,
    title: 'Immutable audit trail',
    description:
      'Every sign-in, role change, deactivation and deletion is written to an activity log with actor, IP address and timestamp.',
  },
  {
    icon: KeyRound,
    title: 'Hardened authentication',
    description:
      'bcrypt password hashing, JWTs in httpOnly cookies, and instant token invalidation the moment a password changes.',
  },
  {
    icon: Database,
    title: 'Built to scale',
    description:
      'Indexed Mongoose schemas, server-side pagination and aggregation pipelines that stay fast as the directory grows.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your account',
    description:
      'Register in seconds. New accounts receive the default role configured by your administrator.',
  },
  {
    step: '02',
    title: 'Get routed to your portal',
    description:
      'Authentication resolves your role and drops you into the admin, member or viewer portal automatically.',
  },
  {
    step: '03',
    title: 'Work within your permissions',
    description:
      'Every screen and every API call reflects exactly what your role is allowed to see and change.',
  },
];

const STATS = [
  { value: '3', label: 'Distinct roles', hint: 'Admin · Member · Viewer' },
  { value: '20+', label: 'REST endpoints', hint: 'All role-guarded' },
  { value: '14', label: 'Audited event types', hint: 'Written on every action' },
  { value: '100%', label: 'Server-side checks', hint: 'No trust in the client' },
];

const TESTIMONIALS = [
  {
    quote:
      'We replaced three internal tools with this. The audit log alone paid for the migration during our first compliance review.',
    name: 'Dana Whitfield',
    role: 'Head of Platform, Arcline',
  },
  {
    quote:
      'The permission model is the first one my team did not have to fight. Roles do exactly what the matrix says they do.',
    name: 'Marcus Iwu',
    role: 'Engineering Manager, Northbeam',
  },
  {
    quote:
      'Read-only access for our auditors used to mean exporting spreadsheets. Now they just log in and see live data.',
    name: 'Sofia Almeida',
    role: 'Director of Operations, Cadence',
  },
];

const ROLE_CARDS = [
  {
    icon: ShieldCheck,
    role: 'Admin',
    tone: 'bg-primary/10 text-primary',
    points: ['Full user CRUD', 'Role and status control', 'Settings and audit log', 'System analytics'],
  },
  {
    icon: UserCog,
    role: 'Member',
    tone: 'bg-brand-3/10 text-brand-3',
    points: ['Personal dashboard', 'Own profile and settings', 'Own activity history', 'Password management'],
  },
  {
    icon: Eye,
    role: 'Viewer',
    tone: 'bg-brand-2/10 text-brand-2',
    points: ['Read-only dashboards', 'Directory and reports', 'Analytics access', 'No mutations, enforced'],
  },
];

export default function HomePage() {
  useDocumentTitle('Role-based user administration');
  const { isAuthenticated, role } = useAuth();
  const primaryHref = isAuthenticated && role ? ROLE_HOME[role] : '/register';
  const primaryLabel = isAuthenticated ? 'Go to your portal' : 'Get started free';

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div
          className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]"
          aria-hidden
        />

        <div className="container relative py-20 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6 animate-fade-in px-3 py-1">
              <Sparkles className="size-3.5" aria-hidden />
              Access control that actually holds
            </Badge>

            <h1 className="animate-fade-in text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              User administration,{' '}
              <span className="text-gradient">without the guesswork</span>
            </h1>

            <p className="animate-fade-in animate-delay-100 mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Manage people, permissions and everything they do — from one portal. Role-based access
              control enforced on the server, live analytics from your database, and an audit trail
              you can defend.
            </p>

            <div className="animate-fade-in animate-delay-200 mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="xl">
                <Link to={primaryHref}>
                  {primaryLabel}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link to="/features">Explore the platform</Link>
              </Button>
            </div>

            <p className="animate-fade-in animate-delay-300 mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {['No credit card required', 'Set up in minutes', 'Cancel anytime'].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-success" aria-hidden />
                  {item}
                </span>
              ))}
            </p>
          </div>

          {/* Product preview */}
          <div className="animate-fade-in animate-delay-500 mx-auto mt-16 max-w-5xl">
            <div className="overflow-hidden rounded-2xl border bg-card shadow-2xl">
              <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                <span className="size-3 rounded-full bg-destructive/60" />
                <span className="size-3 rounded-full bg-warning/60" />
                <span className="size-3 rounded-full bg-success/60" />
                <span className="ml-3 truncate text-xs text-muted-foreground">
                  nexusportal.app/admin/dashboard
                </span>
              </div>

              <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-4">
                {[
                  { label: 'Total users', value: '2,847', tone: 'text-primary' },
                  { label: 'Active', value: '2,613', tone: 'text-success' },
                  { label: 'Admins', value: '12', tone: 'text-brand-3' },
                  { label: 'Events today', value: '431', tone: 'text-brand-2' },
                ].map((tile) => (
                  <div key={tile.label} className="rounded-xl border bg-background p-4">
                    <p className="text-xs text-muted-foreground">{tile.label}</p>
                    <p className={`mt-1 text-2xl font-bold ${tile.tone}`}>{tile.value}</p>
                  </div>
                ))}

                <div className="md:col-span-4">
                  {/* Decorative sparkline standing in for the live dashboard. */}
                  <div className="flex h-32 items-end gap-1.5 rounded-xl border bg-background p-4 sm:h-40">
                    {[38, 52, 44, 61, 55, 72, 68, 81, 74, 88, 83, 95, 91, 100].map((height, index) => (
                      <div
                        key={index}
                        className="flex-1 rounded-t bg-gradient-to-t from-primary/30 to-primary"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- Stats */}
      <section className="border-y bg-muted/30">
        <div className="container py-14">
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <p className="text-4xl font-extrabold tracking-tight text-primary">{stat.value}</p>
                  <p className="mt-2 font-medium">{stat.label}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{stat.hint}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ Features */}
      <section className="container py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Platform
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything an administrator needs
          </h2>
          <p className="mt-4 text-muted-foreground">
            Not a demo. A complete access-control system with the parts most projects skip.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="group transition-all hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------------- Roles */}
      <section className="border-y bg-muted/30 py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Access model
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Three roles, zero ambiguity</h2>
            <p className="mt-4 text-muted-foreground">
              Each role has a defined surface. The server checks it on every request.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {ROLE_CARDS.map(({ icon: Icon, role: roleName, tone, points }) => (
              <Card key={roleName}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <span className={`flex size-11 items-center justify-center rounded-xl ${tone}`}>
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="text-lg font-semibold">{roleName}</h3>
                  </div>
                  <ul className="mt-5 space-y-2.5">
                    {points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- How it works */}
      <section id="how-it-works" className="container py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            How it works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">From sign-up to secured</h2>
          <p className="mt-4 text-muted-foreground">Three steps. No configuration marathon.</p>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3">
          {/* Connector line, desktop only. */}
          <div
            className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
            aria-hidden
          />
          {STEPS.map(({ step, title, description }) => (
            <div key={step} className="relative text-center">
              <span className="relative z-10 mx-auto flex size-14 items-center justify-center rounded-2xl border-2 border-primary bg-background text-lg font-bold text-primary">
                {step}
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------- Testimonials */}
      <section className="border-y bg-muted/30 py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Testimonials
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Trusted by teams who audit</h2>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <Card key={testimonial.name} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-6">
                  <Quote className="size-7 text-primary/30" aria-hidden />
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed">
                    “{testimonial.quote}”
                  </blockquote>
                  {/* A div, not <footer> — the page must expose exactly one
                      contentinfo landmark, which belongs to the site footer. */}
                  <div className="mt-6 flex items-center gap-3 border-t pt-4">
                    <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {testimonial.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- CTA */}
      <section className="container py-20 lg:py-28">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-brand-3 px-6 py-16 text-center sm:px-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:32px_32px]"
            aria-hidden
          />
          <div className="relative mx-auto max-w-2xl text-primary-foreground">
            <Fingerprint className="mx-auto size-12 opacity-80" aria-hidden />
            <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Take control of who can do what
            </h2>
            <p className="mt-4 text-primary-foreground/85">
              Set up your directory, define your roles, and get an audit trail from day one.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="xl" variant="secondary">
                <Link to={primaryHref}>
                  {primaryLabel}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                variant="outline"
                className="border-white/40 bg-transparent text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
              >
                <Link to="/contact">Talk to us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
