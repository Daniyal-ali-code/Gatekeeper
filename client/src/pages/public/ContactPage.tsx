import type { FormEvent } from 'react';
import { Mail, MessageSquare, Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const CONTACT_EMAIL = 'daniyalaliwork24@gmail.com';

export default function ContactPage() {
  useDocumentTitle('Contact');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const subject = String(formData.get('subject') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    const body = [
      `Name: ${name}`,
      `Reply email: ${email}`,
      '',
      message,
    ].join('\\n');

    const composeUrl = new URL('https://mail.google.com/mail/');
    composeUrl.searchParams.set('view', 'cm');
    composeUrl.searchParams.set('fs', '1');
    composeUrl.searchParams.set('to', CONTACT_EMAIL);
    composeUrl.searchParams.set('su', subject);
    composeUrl.searchParams.set('body', body);
    window.open(composeUrl.toString(), '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container relative py-20 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6">
              <MessageSquare className="size-3.5" aria-hidden />
              Get in touch
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Contact the developer
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Questions about Gatekeeper, its implementation or a potential collaboration? Send a
              message using the form or contact me directly by email.
            </p>
          </div>
        </div>
      </section>

      <section className="container py-16 lg:py-20">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <CardContent className="p-6 sm:p-8">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="size-5" aria-hidden />
              </span>
              <h2 className="mt-5 text-lg font-semibold">Email</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Contact Daniyal Ali directly about the Gatekeeper project.
              </p>
              <a
                className="mt-4 inline-block break-all font-medium text-primary underline-offset-4 hover:underline"
                href="https://mail.google.com/mail/?view=cm&fs=1&to=daniyalaliwork24%40gmail.com"
                target="_blank"
                rel="noreferrer"
              >
                {CONTACT_EMAIL}
              </a>
              <p className="mt-8 border-t pt-5 text-sm leading-relaxed text-muted-foreground">
                Project creator and developer: <span className="font-medium text-foreground">Daniyal Ali</span>
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardContent className="p-6 sm:p-8">
              <h2 className="text-lg font-semibold">Send a message</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Complete the fields below. Gmail will open a pre-filled draft for you to review
                and send.
              </p>

              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Your name</Label>
                    <Input id="contact-name" name="name" placeholder="Your name" autoComplete="name" required maxLength={100} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Your email</Label>
                    <Input id="contact-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-subject">Subject</Label>
                  <Input id="contact-subject" name="subject" placeholder="What would you like to discuss?" required maxLength={150} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea id="contact-message" name="message" placeholder="Write your message..." required minLength={10} maxLength={5000} rows={6} />
                </div>

                <Button type="submit" className="w-full sm:w-auto">
                  <Send className="size-4" aria-hidden />
                  Open email to send
                </Button>
              </form>

              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                This form opens a pre-filled Gmail draft; it does not send or store messages
                through the Gatekeeper server. You must review and send the draft yourself.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
