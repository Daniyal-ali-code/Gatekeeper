import { Link } from 'react-router-dom';
import { ArrowRight, Database, Fingerprint, Mail, ShieldCheck, Workflow } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: 'Authorisation belongs on the server',
    description:
      'Browser route guards improve navigation, but Express middleware makes the actual permission decision for protected API operations.',
  },
  {
    icon: Fingerprint,
    title: 'Roles should be explicit',
    description:
      'The application defines Admin, User and Viewer roles, with different access to administrative, personal and read-only workflows.',
  },
  {
    icon: Database,
    title: 'Application data should persist',
    description:
      'Users, settings and activity records are stored in MongoDB through Mongoose models and service-layer operations.',
  },
  {
    icon: Workflow,
    title: 'Important actions should be traceable',
    description:
      'Authentication and user-management events are recorded in an activity history with actor, resource and request context.',
  },
];

export default function AboutPage() {
  useDocumentTitle('About Gatekeeper');

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container relative py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6">
              About the project
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Identity and access management with clear boundaries
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Gatekeeper is a self-hosted MERN and TypeScript application for managing user
              accounts, role permissions and activity history. It demonstrates how a React
              interface can work with an Express API that enforces access rules on the server.
              Gatekeeper was created and developed by Daniyal Ali.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild>
                <Link to="/features">
                  Explore the implementation
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/">Back to overview</Link>
              </Button>
            </div>
            <p className="mt-8 text-sm text-muted-foreground">
              Project creator and maintainer: <strong className="text-foreground">Daniyal Ali</strong>
              {' · '}
              <a className="underline underline-offset-4 hover:text-foreground" href="https://github.com/Daniyal-ali-code/Gatekeeper" target="_blank" rel="noreferrer">GitHub repository</a>
              {' · '}
              <a className="underline underline-offset-4 hover:text-foreground" href="https://www.linkedin.com/in/daniyal-ali-code/" target="_blank" rel="noreferrer">LinkedIn</a>
              {' · '}
              <a className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground" href="mailto:daniyalaliwork24@gmail.com">
                <Mail className="size-3.5" aria-hidden /> Email
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="container py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Design principles
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            What the implementation is built around
          </h2>
          <p className="mt-4 text-muted-foreground">
            These principles describe the behaviour implemented in the application, not claims
            about a commercial service or customer base.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {PRINCIPLES.map(({ icon: Icon, title, description }) => (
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
      </section>
    </>
  );
}
