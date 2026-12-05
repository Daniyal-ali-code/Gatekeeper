import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePublicSettingsQuery } from '@/hooks/useSettings';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().min(1, 'Email is required').email('Please enter a valid email address'),
  company: z.string().trim().max(80).optional(),
  topic: z.enum(['sales', 'support', 'security', 'other'], {
    errorMap: () => ({ message: 'Please choose a topic' }),
  }),
  message: z
    .string()
    .trim()
    .min(20, 'Please give us at least 20 characters so we can help')
    .max(2000, 'Please keep your message under 2000 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

const CHANNELS = [
  {
    icon: Mail,
    title: 'Email us',
    detail: 'We reply within one business day.',
    valueKey: 'email' as const,
  },
  { icon: Phone, title: 'Call us', detail: 'Mon–Fri, 9am–6pm GMT', value: '+44 20 7946 0958' },
  { icon: MapPin, title: 'Visit us', detail: 'By appointment', value: '18 Finsbury Square, London' },
  { icon: Clock, title: 'Support hours', detail: 'Priority plans include 24/7', value: '09:00 – 18:00 GMT' },
];

const FAQS = [
  {
    question: 'Can I change what a new account can do by default?',
    answer:
      'Yes. An administrator sets the default role for self-registration under Settings, and can disable self-registration entirely.',
  },
  {
    question: 'What exactly ends up in the audit log?',
    answer:
      'Sign-ins, sign-outs, registrations, user creation, updates, deletions, role changes, activations, deactivations, password changes and settings updates — each with the actor, target and IP address.',
  },
  {
    question: 'Can a viewer be tricked into changing data?',
    answer:
      'No. Viewer accounts are rejected by server middleware on every mutating endpoint. Hiding the buttons is a convenience; the refusal happens on the server.',
  },
  {
    question: 'Do you support SSO?',
    answer:
      'SSO and SCIM provisioning are available on the Enterprise plan. Get in touch and we will walk you through the setup.',
  },
];

export default function ContactPage() {
  useDocumentTitle('Contact');
  const [submitted, setSubmitted] = useState(false);
  const { data: settings } = usePublicSettingsQuery();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', company: '', message: '' },
  });

  const topic = watch('topic');
  const supportEmail = settings?.supportEmail ?? 'support@example.com';

  const onSubmit = async (values: ContactForm): Promise<void> => {
    // This marketing form has no backing endpoint by design — the API surface
    // is scoped to the portal. Wire it to your CRM or a transactional mail
    // provider here; the validation and UX around it are already in place.
    await new Promise((resolve) => setTimeout(resolve, 700));
    console.info('Contact form submission', values);
    setSubmitted(true);
    reset();
    toast.success('Thanks — your message is on its way.');
  };

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container relative py-20 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-6">
              <MessageSquare className="size-3.5" aria-hidden />
              Contact
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Let's talk</h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Questions about roles, migration or compliance? Send us a note and a real person will
              get back to you.
            </p>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Channels */}
          <div className="space-y-4 lg:col-span-1">
            {CHANNELS.map(({ icon: Icon, title, detail, value, valueKey }) => (
              <Card key={title}>
                <CardContent className="flex gap-4 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium">{title}</p>
                    <p className="mt-0.5 truncate text-sm text-foreground">
                      {valueKey === 'email' ? supportEmail : value}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Form */}
          <Card className="lg:col-span-2">
            <CardContent className="p-6 sm:p-8">
              {submitted ? (
                <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
                    <CheckCircle2 className="size-7" aria-hidden />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold">Message sent</h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                      Thanks for reaching out. We reply to every message within one business day.
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contact-name">Full name</Label>
                      <Input
                        id="contact-name"
                        placeholder="Jordan Blake"
                        autoComplete="name"
                        invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        {...register('name')}
                      />
                      {errors.name && (
                        <p id="contact-name-error" className="text-sm text-destructive">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-email">Work email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="you@company.com"
                        autoComplete="email"
                        invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        {...register('email')}
                      />
                      {errors.email && (
                        <p id="contact-email-error" className="text-sm text-destructive">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contact-company">Company (optional)</Label>
                      <Input
                        id="contact-company"
                        placeholder="Acme Inc."
                        autoComplete="organization"
                        {...register('company')}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-topic">Topic</Label>
                      <Select
                        value={topic}
                        onValueChange={(value) =>
                          setValue('topic', value as ContactForm['topic'], { shouldValidate: true })
                        }
                      >
                        <SelectTrigger id="contact-topic" aria-invalid={Boolean(errors.topic)}>
                          <SelectValue placeholder="Choose a topic" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sales">Sales enquiry</SelectItem>
                          <SelectItem value="support">Technical support</SelectItem>
                          <SelectItem value="security">Security or compliance</SelectItem>
                          <SelectItem value="other">Something else</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.topic && <p className="text-sm text-destructive">{errors.topic.message}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={6}
                      placeholder="Tell us what you are trying to solve…"
                      invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      {...register('message')}
                    />
                    {errors.message && (
                      <p id="contact-message-error" className="text-sm text-destructive">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                    <Send className="size-4" />
                    Send message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              FAQ
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">Common questions</h2>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
            {FAQS.map((faq) => (
              <Card key={faq.question}>
                <CardContent className="p-6">
                  <h3 className="font-semibold">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
