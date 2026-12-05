import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, KeyRound, Save, ShieldCheck, X } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge, StatusBadge } from '@/components/common/RoleBadge';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useChangePassword, useUpdateProfile } from '@/hooks/useProfile';
import { ROLE_DESCRIPTION } from '@/lib/constants';
import { formatDateTime, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  avatar: z.string().trim().url('Avatar must be a valid URL').or(z.literal('')),
  location: z.string().trim().max(120, 'Location is too long'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[a-z]/, 'Password must contain a lowercase letter')
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/\d/, 'Password must contain a number'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current one',
    path: ['newPassword'],
  });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { label: 'One lowercase letter', test: (value: string) => /[a-z]/.test(value) },
  { label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'One number', test: (value: string) => /\d/.test(value) },
];

/** Shared by all three portals — every role manages their own account here. */
export default function ProfilePage() {
  useDocumentTitle('Your profile');

  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const [tab, setTab] = useState('profile');

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', avatar: '', location: '' },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (!user) return;
    profileForm.reset({ name: user.name, avatar: user.avatar ?? '', location: user.location ?? '' });
  }, [user, profileForm]);

  const newPassword = passwordForm.watch('newPassword') ?? '';

  if (!user) return null;

  const onSaveProfile = (values: ProfileForm): void => {
    updateProfile.mutate(
      { name: values.name, avatar: values.avatar.trim() || null, location: values.location.trim() },
      { onSuccess: (result) => profileForm.reset({
          name: result.data.user.name,
          avatar: result.data.user.avatar ?? '',
          location: result.data.user.location ?? '',
        }) },
    );
  };

  const onChangePassword = (values: PasswordForm): void => {
    changePassword.mutate(
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      },
      { onSuccess: () => passwordForm.reset() },
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Your profile" description="Manage your account details and password." />

      {/* Identity summary */}
      <Card>
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <UserAvatar name={user.name} avatar={user.avatar} className="size-20 text-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="truncate text-xl font-semibold">{user.name}</h2>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            {user.location && <p className="text-sm text-muted-foreground">{user.location}</p>}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <RoleBadge role={user.role} />
              <StatusBadge status={user.status} />
            </div>
          </div>
          <div className="shrink-0 text-sm text-muted-foreground sm:text-right">
            <p>Member since {formatDateTime(user.createdAt)}</p>
            <p className="mt-0.5">Last sign-in {formatRelative(user.lastLogin)}</p>
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        {/* ------------------------------------------------------------ Profile */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Personal information</CardTitle>
              <CardDescription>
                Your email address is managed by an administrator and cannot be changed here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-5"
                noValidate
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile-name">Full name</Label>
                    <Input
                      id="profile-name"
                      invalid={Boolean(profileForm.formState.errors.name)}
                      {...profileForm.register('name')}
                    />
                    {profileForm.formState.errors.name && (
                      <p className="text-sm text-destructive">
                        {profileForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="profile-email">Email address</Label>
                    <Input id="profile-email" value={user.email} disabled readOnly />
                    <p className="text-xs text-muted-foreground">
                      Contact an administrator to change this.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-location">City / Area</Label>
                  <Input
                    id="profile-location"
                    placeholder="Gulshan-e-Iqbal, Karachi, Pakistan"
                    invalid={Boolean(profileForm.formState.errors.location)}
                    {...profileForm.register('location')}
                  />
                  {profileForm.formState.errors.location && (
                    <p className="text-sm text-destructive">
                      {profileForm.formState.errors.location.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Add your neighbourhood, city or district. You can use any location.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-avatar">Avatar URL</Label>
                  <Input
                    id="profile-avatar"
                    placeholder="https://example.com/avatar.png"
                    invalid={Boolean(profileForm.formState.errors.avatar)}
                    {...profileForm.register('avatar')}
                  />
                  {profileForm.formState.errors.avatar && (
                    <p className="text-sm text-destructive">
                      {profileForm.formState.errors.avatar.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Leave blank to show your initials instead.
                  </p>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    loading={updateProfile.isPending}
                    disabled={!profileForm.formState.isDirty}
                  >
                    <Save className="size-4" />
                    Save changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ----------------------------------------------------------- Security */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Change password</CardTitle>
              <CardDescription>
                Changing your password signs you out everywhere, including this session.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="max-w-md space-y-5"
                noValidate
              >
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current password</Label>
                  <Input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    invalid={Boolean(passwordForm.formState.errors.currentPassword)}
                    {...passwordForm.register('currentPassword')}
                  />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-sm text-destructive">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="new-password">New password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    invalid={Boolean(passwordForm.formState.errors.newPassword)}
                    {...passwordForm.register('newPassword')}
                  />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-sm text-destructive">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}

                  <ul className="grid gap-1.5 pt-1 sm:grid-cols-2">
                    {PASSWORD_RULES.map((rule) => {
                      const met = rule.test(newPassword);
                      return (
                        <li
                          key={rule.label}
                          className={cn(
                            'flex items-center gap-1.5 text-xs transition-colors',
                            met ? 'text-success' : 'text-muted-foreground',
                          )}
                        >
                          {met ? (
                            <Check className="size-3.5 shrink-0" aria-hidden />
                          ) : (
                            <X className="size-3.5 shrink-0" aria-hidden />
                          )}
                          {rule.label}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-new-password">Confirm new password</Label>
                  <Input
                    id="confirm-new-password"
                    type="password"
                    autoComplete="new-password"
                    invalid={Boolean(passwordForm.formState.errors.confirmPassword)}
                    {...passwordForm.register('confirmPassword')}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-sm text-destructive">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Alert variant="info">
                  <ShieldCheck />
                  <AlertDescription>
                    Every token issued before the change is immediately invalidated. You will need
                    to sign in again with your new password.
                  </AlertDescription>
                </Alert>

                <Button type="submit" loading={changePassword.isPending}>
                  <KeyRound className="size-4" />
                  Change password
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------------------------------------------------------- Permissions */}
        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>Your access</CardTitle>
              <CardDescription>What your role allows you to do</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-4">
                <RoleBadge role={user.role} />
                <p className="text-sm text-muted-foreground">{ROLE_DESCRIPTION[user.role]}</p>
              </div>

              <Alert variant="info">
                <ShieldCheck />
                <AlertDescription>
                  Only an administrator can change your role. Every request you make is authorised
                  on the server against the role shown above.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
