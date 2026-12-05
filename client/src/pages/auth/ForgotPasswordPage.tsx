import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, MailCheck, Send } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { authService } from '@/services/auth.service';
import { toErrorMessage } from '@/services/api';

const forgotSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Please enter a valid email address'),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset your password');

  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotForm): Promise<void> => {
    setFormError(null);
    try {
      const result = await authService.forgotPassword(values.email);
      // Outside production the API returns the token directly, since no mail
      // provider is configured. This makes the flow walkable end to end.
      setDevToken(result.data.devResetToken ?? null);
      setSent(true);
    } catch (error) {
      setFormError(toErrorMessage(error, 'We could not send the reset link. Please try again.'));
    }
  };

  if (sent) {
    return (
      <div className="space-y-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <MailCheck className="size-7" aria-hidden />
        </span>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Check your inbox</h1>
          <p className="text-sm text-muted-foreground">
            If an account exists for <span className="font-medium text-foreground">{getValues('email')}</span>,
            we have sent a link to reset your password. The link expires in 30 minutes.
          </p>
        </div>

        {devToken && (
          <Alert variant="info" className="text-left">
            <AlertCircle />
            <AlertDescription className="space-y-2">
              <p className="font-medium">Development mode</p>
              <p className="text-xs">
                No email provider is configured, so the reset token is shown here instead.
              </p>
              <Button asChild size="sm" className="mt-1">
                <Link to={`/reset-password?token=${devToken}`}>Open reset link</Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
            Use a different email
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/login">
              <ArrowLeft className="size-4" />
              Back to sign in
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Forgot your password?</h1>
        <p className="text-sm text-muted-foreground">
          Enter the email on your account and we will send you a link to set a new password.
        </p>
      </div>

      {formError && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="ahmed.raza@example.com"
            autoComplete="email"
            autoFocus
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          <Send className="size-4" />
          Send reset link
        </Button>
      </form>

      <Button asChild variant="ghost" className="w-full">
        <Link to="/login">
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      </Button>
    </div>
  );
}
