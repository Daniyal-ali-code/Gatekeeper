import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Heart, Lightbulb, Scale, Target, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const VALUES = [
  {
    icon: Scale,
    title: 'Least privilege by default',
    description:
      'New accounts start with the narrowest useful role. Access is something you grant deliberately, never something that accumulates by accident.',
  },
  {
    icon: Lightbulb,
    title: 'Obvious over clever',
    description:
      'A permission model nobody can explain is a permission model nobody can trust. Ours fits on one screen and behaves exactly as written.',
  },
  {
    icon: Compass,
    title: 'Auditable or it did not happen',
    description:
      'Every consequential action writes a log entry with an actor, a target and a timestamp. Reconstructing what changed is never guesswork.',
  },
  {
    icon: Heart,
    title: 'Built for the people on call',
    description:
      'Clear error messages, honest loading states and confirmation before anything irreversible. The boring details are the whole job.',
  },
];

const MILESTONES = [
  {
    year: '2021',
    title: 'The problem',
    description:
      'Three internal admin tools, three different permission models and no shared audit trail. Access reviews took a full week.',
  },
  {
    year: '2022',
    title: 'First principles',
    description:
      'We rebuilt around one idea: the server is the only place a permission decision is ever made.',
  },
  {
    year: '2024',
    title: 'Open platform',
    description:
      'The REST API opened up so teams could wire their own provisioning without weakening the access model.',
  },
  {
    year: '2026',
    title: 'Where we are',
    description:
      'Thousands of directories run on Nexus, with role changes and deletions fully reconstructible from the log.',
  },
];

const TEAM = [
  { name: 'Alex Morgan', role: 'Founder & CEO', focus: 'Access control architecture' },
  { name: 'Priya Nair', role: 'Head of Engineering', focus: 'Platform and API design' },
  { name: 'Samuel Okafor', role: 'Head of Security', focus: 'Threat modelling and audit' },
  { name: 'Clara Bergman', role: 'Head of Design', focus: 'Administrative experience' },
];

export default function AboutPage() {
  useDocumentTitle('About');

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container relative py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6">
              About us
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              We build the layer everyone assumes already works
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Gatekeeper started as an internal tool built out of frustration: every product we
              shipped needed users, roles and an audit trail, and every product got a slightly
              different, slightly broken version of all three.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="container py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge variant="secondary" className="mb-4">
              Our mission
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              Make correct access control the path of least resistance
            </h2>
            <div className="mt-6 space-y-4 text-muted-foreground">
              <p>
                Most access-control bugs are not exotic. They are a button hidden in the UI while the
                endpoint behind it stayed wide open, or a role that quietly kept a permission after a
                demotion.
              </p>
              <p>
                We fix that by making the server the single source of truth. The interface reflects
                permissions; it never defines them. If a viewer calls an admin endpoint directly, the
                request is rejected — there is no client-side shortcut to work around.
              </p>
              <p>
                The result is a platform where the permission matrix on the Roles screen is not
                documentation of intent. It is a description of what the code actually does.
              </p>
            </div>
            <Button asChild className="mt-8">
              <Link to="/features">
                See how it works
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Users, value: '2,800+', label: 'Managed accounts' },
              { icon: Target, value: '99.98%', label: 'API availability' },
              { icon: Scale, value: '3', label: 'First-class roles' },
              { icon: Compass, value: '14', label: 'Audited event types' },
            ].map(({ icon: Icon, value, label }) => (
              <Card key={label}>
                <CardContent className="p-6">
                  <Icon className="size-6 text-primary" aria-hidden />
                  <p className="mt-4 text-3xl font-bold tracking-tight">{value}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y bg-muted/30 py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              What we believe
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Four principles we hold to</h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardContent className="flex gap-5 p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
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
        </div>
      </section>

      {/* Timeline */}
      <section className="container py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Our story
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How we got here</h2>
        </div>

        <ol className="mx-auto mt-14 max-w-3xl space-y-8">
          {MILESTONES.map((milestone, index) => (
            <li key={milestone.year} className="flex gap-6">
              <div className="flex flex-col items-center">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-primary bg-background text-sm font-bold text-primary">
                  {milestone.year}
                </span>
                {index < MILESTONES.length - 1 && <span className="mt-2 w-px flex-1 bg-border" />}
              </div>
              <div className="pb-2">
                <h3 className="font-semibold">{milestone.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {milestone.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Team */}
      <section id="careers" className="border-t bg-muted/30 py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Team
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">The people behind Nexus</h2>
            <p className="mt-4 text-muted-foreground">
              A small team with a long history of cleaning up other people's permission systems.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member) => (
              <Card key={member.name} className="text-center">
                <CardContent className="p-6">
                  <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-brand-3 text-lg font-bold text-primary-foreground">
                    {member.name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')}
                  </span>
                  <h3 className="mt-4 font-semibold">{member.name}</h3>
                  <p className="text-sm text-primary">{member.role}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{member.focus}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-14 text-center">
            <p className="text-muted-foreground">We are hiring across engineering and security.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link to="/contact">
                Get in touch
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
