import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  Database,
  Gauge,
  KeyRound,
  Lock,
  Search,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PERMISSION_MATRIX } from '@/lib/constants';

const CAPABILITIES = [
  {
    icon: Users,
    title: 'User directory',
    description: 'Search, filter by role and status, sort any column, and paginate server-side.',
    points: ['Debounced search', 'Role and status filters', 'Sortable columns', 'Server-side pagination'],
  },
  {
    icon: ShieldCheck,
    title: 'Permission enforcement',
    description: 'Role checks live in middleware, applied to every route that touches data.',
    points: ['401 for anonymous callers', '403 for wrong role', 'Self-access scoping', 'Guard rails on last admin'],
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'Aggregation pipelines compute growth, sign-ins and distribution on demand.',
    points: ['Cumulative growth', 'Daily sign-ins', 'Role distribution', 'Event breakdown'],
  },
  {
    icon: Activity,
    title: 'Audit log',
    description: 'A durable record of every consequential action, filterable by actor and type.',
    points: ['Actor and target', 'IP and user agent', 'Filter by event type', 'Per-user history'],
  },
  {
    icon: KeyRound,
    title: 'Authentication',
    description: 'bcrypt hashing, JWTs in httpOnly cookies, and a full password recovery flow.',
    points: ['bcrypt at 12 rounds', 'httpOnly cookie sessions', 'Forgot and reset password', 'Instant token revocation'],
  },
  {
    icon: ServerCog,
    title: 'Operations',
    description: 'Rate limiting, security headers and structured logging out of the box.',
    points: ['Per-window rate limits', 'Helmet security headers', 'Strict CORS allow-list', 'Structured request logs'],
  },
];

const SECURITY = [
  {
    icon: Lock,
    title: 'Passwords are never stored',
    description:
      'Only a bcrypt hash at 12 rounds is persisted, and the field is excluded from queries by default so it cannot leak through a careless response.',
  },
  {
    icon: ShieldCheck,
    title: 'The client is never trusted',
    description:
      'Route guards in the browser exist for usability. Authorisation happens in server middleware on every request, so bypassing the UI achieves nothing.',
  },
  {
    icon: Database,
    title: 'Injection is neutralised',
    description:
      'Request bodies are sanitised of MongoDB operators and validated against strict Zod schemas before any handler sees them.',
  },
  {
    icon: Gauge,
    title: 'Brute force is throttled',
    description:
      'Credential endpoints carry a tighter rate limit than the rest of the API, and failed sign-ins never reveal whether an email exists.',
  },
];

const PLANS = [
  {
    name: 'Starter',
    price: '$0',
    cadence: 'forever',
    description: 'For small teams getting their access model in order.',
    features: ['Up to 25 users', 'All three roles', 'Audit log (30 days)', 'Community support'],
    cta: 'Get started',
    highlighted: false,
  },
  {
    name: 'Growth',
    price: '$49',
    cadence: 'per month',
    description: 'For organisations that answer to an auditor.',
    features: [
      'Unlimited users',
      'Full audit retention',
      'Advanced analytics',
      'API access',
      'Priority support',
    ],
    cta: 'Start free trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: 'annual',
    description: 'For regulated environments with bespoke requirements.',
    features: [
      'Everything in Growth',
      'SSO and SCIM',
      'Custom roles',
      'Dedicated environment',
      'SLA and onboarding',
    ],
    cta: 'Contact sales',
    highlighted: false,
  },
];

export default function FeaturesPage() {
  useDocumentTitle('Features');

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container relative py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6">
              <Sparkles className="size-3.5" aria-hidden />
              Features
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Every part of user administration, done properly
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              From the directory table to the audit trail to the middleware that guards it all — here
              is exactly what you get.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="container py-20 lg:py-28">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map(({ icon: Icon, title, description, points }) => (
            <Card key={title} className="flex flex-col transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-1 flex-col p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h2 className="mt-5 font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                <ul className="mt-5 space-y-2 border-t pt-4">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Permission matrix */}
      <section className="border-y bg-muted/30 py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Permission matrix
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Who can do what</h2>
            <p className="mt-4 text-muted-foreground">
              This table is not aspirational. It mirrors the middleware that runs on every request.
            </p>
          </div>

          <Card className="mx-auto mt-12 max-w-4xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">Capability</TableHead>
                  <TableHead className="text-center">Admin</TableHead>
                  <TableHead className="text-center">Member</TableHead>
                  <TableHead className="text-center">Viewer</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PERMISSION_MATRIX.map((row) => (
                  <TableRow key={row.capability}>
                    <TableCell>
                      <p className="font-medium">{row.capability}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{row.description}</p>
                    </TableCell>
                    {(['ADMIN', 'USER', 'VIEWER'] as const).map((roleKey) => (
                      <TableCell key={roleKey} className="text-center">
                        {row.roles[roleKey] ? (
                          <>
                            <Check className="mx-auto size-5 text-success" aria-hidden />
                            <span className="sr-only">Allowed</span>
                          </>
                        ) : (
                          <>
                            <X className="mx-auto size-5 text-muted-foreground/40" aria-hidden />
                            <span className="sr-only">Not allowed</span>
                          </>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="container py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Security
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Defence in depth</h2>
          <p className="mt-4 text-muted-foreground">
            Four layers, each of which would be enough on its own to stop the common failures.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {SECURITY.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardContent className="flex gap-5 p-6">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t bg-muted/30 py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Pricing
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Straightforward plans</h2>
            <p className="mt-4 text-muted-foreground">Start free. Upgrade when your auditor asks.</p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={
                  plan.highlighted
                    ? 'relative border-primary shadow-lg lg:-translate-y-3'
                    : 'relative'
                }
              >
                {plan.highlighted && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge>
                )}
                <CardContent className="flex h-full flex-col p-6">
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                  <p className="mt-6">
                    <span className="text-4xl font-extrabold tracking-tight">{plan.price}</span>
                    <span className="ml-2 text-sm text-muted-foreground">{plan.cadence}</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 border-t pt-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    className="mt-6 w-full"
                    variant={plan.highlighted ? 'default' : 'outline'}
                  >
                    <Link to={plan.name === 'Enterprise' ? '/contact' : '/register'}>{plan.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <Card className="overflow-hidden border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col items-center gap-6 p-10 text-center sm:p-14">
            <Search className="size-10 text-primary" aria-hidden />
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Want to see it with your own data?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
                Create an account and explore the portal. It takes about a minute.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link to="/register">
                  Create your account
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/contact">Book a walkthrough</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
