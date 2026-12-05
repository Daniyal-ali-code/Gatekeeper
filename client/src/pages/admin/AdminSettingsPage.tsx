import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, Save, Settings2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/StateViews';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSettingsQuery, useUpdateSettings } from '@/hooks/useSettings';
import { formatDateTime } from '@/lib/format';

const settingsSchema = z.object({
  appName: z.string().trim().min(2, 'App name must be at least 2 characters').max(60),
  supportEmail: z
    .string()
    .trim()
    .min(1, 'Support email is required')
    .email('Please enter a valid email address'),
  allowRegistration: z.boolean(),
  defaultRole: z.enum(['USER', 'VIEWER']),
  maintenanceMode: z.boolean(),
  sessionTimeoutMinutes: z.coerce
    .number()
    .int('Must be a whole number')
    .min(5, 'Minimum is 5 minutes')
    .max(1440, 'Maximum is 1440 minutes'),
  passwordMinLength: z.coerce
    .number()
    .int('Must be a whole number')
    .min(8, 'Minimum is 8 characters')
    .max(64, 'Maximum is 64 characters'),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export default function AdminSettingsPage() {
  useDocumentTitle('Settings');

  const { data, isLoading, isError, error, refetch } = useSettingsQuery();
  const updateSettings = useUpdateSettings();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      appName: '',
      supportEmail: '',
      allowRegistration: true,
      defaultRole: 'USER',
      maintenanceMode: false,
      sessionTimeoutMinutes: 60,
      passwordMinLength: 8,
    },
  });

  const settings = data?.settings;

  // Seed the form once the stored settings arrive.
  useEffect(() => {
    if (!settings) return;
    reset({
      appName: settings.appName,
      supportEmail: settings.supportEmail,
      allowRegistration: settings.allowRegistration,
      defaultRole: settings.defaultRole,
      maintenanceMode: settings.maintenanceMode,
      sessionTimeoutMinutes: settings.sessionTimeoutMinutes,
      passwordMinLength: settings.passwordMinLength,
    });
  }, [settings, reset]);

  const allowRegistration = watch('allowRegistration');
  const maintenanceMode = watch('maintenanceMode');
  const defaultRole = watch('defaultRole');

  const onSubmit = (values: SettingsForm): void => {
    updateSettings.mutate(values, {
      // Re-baseline the form so `isDirty` reflects the saved state.
      onSuccess: (result) => reset(result.data.settings),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Settings" description="Loading application configuration…" />
        {[0, 1, 2].map((index) => (
          <Card key={index}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError || !settings) {
    return (
      <div className="space-y-6">
        <PageHeader title="Settings" />
        <ErrorState
          error={error}
          title="Unable to load settings"
          description="We could not retrieve the application configuration."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <PageHeader
        title="Settings"
        description="Application-wide configuration. Changes are written to the audit log."
        actions={
          <Button type="submit" loading={updateSettings.isPending} disabled={!isDirty}>
            <Save className="size-4" />
            {isDirty ? 'Save changes' : 'Saved'}
          </Button>
        }
      />

      {maintenanceMode && (
        <Alert variant="warning">
          <AlertTriangle />
          <AlertTitle>Maintenance mode is on</AlertTitle>
          <AlertDescription>
            Communicate the maintenance window to your users before saving this setting.
          </AlertDescription>
        </Alert>
      )}

      {/* General */}
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>How your organisation is identified across the portal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appName">Application name</Label>
              <Input id="appName" invalid={Boolean(errors.appName)} {...register('appName')} />
              {errors.appName && <p className="text-sm text-destructive">{errors.appName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="supportEmail">Support email</Label>
              <Input
                id="supportEmail"
                type="email"
                invalid={Boolean(errors.supportEmail)}
                {...register('supportEmail')}
              />
              {errors.supportEmail && (
                <p className="text-sm text-destructive">{errors.supportEmail.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Access */}
      <Card>
        <CardHeader>
          <CardTitle>Access</CardTitle>
          <CardDescription>Who can join, and what they can do when they arrive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-start justify-between gap-6">
            <div className="space-y-0.5">
              <Label htmlFor="allowRegistration">Allow self-registration</Label>
              <p className="text-sm text-muted-foreground">
                When off, only an administrator can create accounts and the public register form is
                disabled.
              </p>
            </div>
            <Switch
              id="allowRegistration"
              checked={allowRegistration}
              onCheckedChange={(checked) =>
                setValue('allowRegistration', checked, { shouldDirty: true })
              }
            />
          </div>

          <Separator />

          <div className="flex flex-col gap-2 sm:max-w-xs">
            <Label htmlFor="defaultRole">Default role for new accounts</Label>
            <Select
              value={defaultRole}
              onValueChange={(value) =>
                setValue('defaultRole', value as SettingsForm['defaultRole'], { shouldDirty: true })
              }
            >
              <SelectTrigger id="defaultRole">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">Member</SelectItem>
                <SelectItem value="VIEWER">Viewer</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Admin cannot be a default role — it must always be granted deliberately.
            </p>
          </div>

          <Separator />

          <div className="flex items-start justify-between gap-6">
            <div className="space-y-0.5">
              <Label htmlFor="maintenanceMode">Maintenance mode</Label>
              <p className="text-sm text-muted-foreground">
                Signals to the public site that the service is undergoing maintenance.
              </p>
            </div>
            <Switch
              id="maintenanceMode"
              checked={maintenanceMode}
              onCheckedChange={(checked) =>
                setValue('maintenanceMode', checked, { shouldDirty: true })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Session and password policy</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeoutMinutes">Session timeout (minutes)</Label>
              <Input
                id="sessionTimeoutMinutes"
                type="number"
                min={5}
                max={1440}
                invalid={Boolean(errors.sessionTimeoutMinutes)}
                {...register('sessionTimeoutMinutes')}
              />
              {errors.sessionTimeoutMinutes && (
                <p className="text-sm text-destructive">{errors.sessionTimeoutMinutes.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="passwordMinLength">Minimum password length</Label>
              <Input
                id="passwordMinLength"
                type="number"
                min={8}
                max={64}
                invalid={Boolean(errors.passwordMinLength)}
                {...register('passwordMinLength')}
              />
              {errors.passwordMinLength && (
                <p className="text-sm text-destructive">{errors.passwordMinLength.message}</p>
              )}
            </div>
          </div>

          <Alert variant="info">
            <Settings2 />
            <AlertDescription>
              Passwords are always hashed with bcrypt at 12 rounds and are never stored or logged in
              plain text. This setting only raises the minimum length users must meet.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <div className="flex flex-col items-start justify-between gap-3 border-t pt-4 sm:flex-row sm:items-center">
        <p className="text-xs text-muted-foreground">
          Last updated {formatDateTime(settings.updatedAt)}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => reset()}
            disabled={!isDirty || updateSettings.isPending}
          >
            Discard changes
          </Button>
          <Button type="submit" loading={updateSettings.isPending} disabled={!isDirty}>
            <Save className="size-4" />
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}
