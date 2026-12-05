import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MessageSquare, Settings2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePublicSettingsQuery } from '@/hooks/useSettings';

export default function ContactPage() {
  useDocumentTitle('Contact');
  const { data: settings } = usePublicSettingsQuery();
  const supportEmail = settings?.supportEmail?.trim();
  const hasConfiguredEmail = Boolean(supportEmail && !supportEmail.toLowerCase().endsWith('.test') && supportEmail.toLowerCase() !== 'support@example.com');

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container relative py-20 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6">
              <MessageSquare className="size-3.5" aria-hidden />
              Project contact
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Contact and support
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Gatekeeper is a self-hosted project. It does not include a hosted support team or a
              message-delivery backend, so this page only displays a support address when one has
              been configured by an administrator.
            </p>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="size-5" aria-hidden />
              </span>
              <h2 className="mt-5 font-semibold">Support email</h2>
              {hasConfiguredEmail ? (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Use the configured address to contact the team responsible for this deployment.
                  </p>
                  <a
                    className="mt-4 inline-block font-medium text-primary underline-offset-4 hover:underline"
                    href={`mailto:${supportEmail}`}
                  >
                    {supportEmail}
                  </a>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No support address has been configured. Set a real address in Admin → Settings
                  before publishing this deployment.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Settings2 className="size-5" aria-hidden />
              </span>
              <h2 className="mt-5 font-semibold">Contact form delivery</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                No contact form is shown because the project does not currently connect submissions
                to an email provider or CRM. This avoids reporting messages as sent when no
                delivery service is configured.
              </p>
              <Button asChild variant="outline" className="mt-5">
                <Link to="/features">
                  Review project features
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
