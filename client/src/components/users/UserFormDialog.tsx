import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROLE_DESCRIPTION } from '@/lib/constants';
import type { CreateUserPayload, UpdateUserPayload } from '@/services/user.service';
import type { User, UserRole, UserStatus } from '@/types';

const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/\d/, 'Password must contain a number');

const baseFields = {
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  email: z.string().trim().min(1, 'Email is required').email('Please enter a valid email address'),
  role: z.enum(['ADMIN', 'USER', 'VIEWER']),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  location: z.string().trim().max(120, 'Location is too long').optional(),
  avatar: z
    .string()
    .trim()
    .url('Avatar must be a valid URL')
    .or(z.literal(''))
    .optional(),
};

const createSchema = z.object({ ...baseFields, password: passwordField });

// On edit the password is optional — an empty field means "leave it unchanged".
const editSchema = z.object({
  ...baseFields,
  password: z.union([passwordField, z.literal('')]).optional(),
});

type UserFormValues = z.infer<typeof createSchema>;

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present when editing; absent when creating. */
  user?: User | null;
  submitting?: boolean;
  onCreate: (payload: CreateUserPayload) => void;
  onUpdate: (id: string, payload: UpdateUserPayload) => void;
  /** Prevents an admin from changing their own role or status in this form. */
  currentUserId?: string;
}

const EMPTY_VALUES: UserFormValues = {
  name: '',
  email: '',
  password: '',
  role: 'USER',
  status: 'ACTIVE',
  avatar: '',
  location: '',
};

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  submitting = false,
  onCreate,
  onUpdate,
  currentUserId,
}: UserFormDialogProps) {
  const isEditing = Boolean(user);
  const isSelf = Boolean(user && user._id === currentUserId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(isEditing ? editSchema : createSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Re-seed the form each time the dialog opens for a different record.
  useEffect(() => {
    if (!open) return;

    reset(
      user
        ? {
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            status: user.status,
            avatar: user.avatar ?? '',
            location: user.location ?? '',
          }
        : EMPTY_VALUES,
    );
  }, [open, user, reset]);

  const role = watch('role');
  const status = watch('status');

  const onSubmit = (values: UserFormValues): void => {
    const avatar = values.avatar?.trim() ? values.avatar.trim() : null;

    if (user) {
      const payload: UpdateUserPayload = {
        name: values.name,
        email: values.email,
        avatar,
        location: values.location?.trim() || '',
      };
      // Only send role/status when they may legitimately change.
      if (!isSelf) {
        payload.role = values.role;
        payload.status = values.status;
      }
      if (values.password) payload.password = values.password;

      onUpdate(user._id, payload);
      return;
    }

    onCreate({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
      status: values.status,
      avatar,
      location: values.location?.trim() || '',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit user' : 'Create user'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update this account. Leave the password blank to keep the current one.'
              : 'Add a new account and assign its role and status.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="user-name">Full name</Label>
            <Input
              id="user-name"
              placeholder="Hassan Raza"
              invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-email">Email address</Label>
            <Input
              id="user-email"
              type="email"
              placeholder="hassan.raza@example.com"
              invalid={Boolean(errors.email)}
              {...register('email')}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-location">City / Area</Label>
            <Input
              id="user-location"
              placeholder="Johar Town, Lahore, Pakistan"
              invalid={Boolean(errors.location)}
              {...register('location')}
            />
            {errors.location && <p className="text-sm text-destructive">{errors.location.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-password">
              {isEditing ? 'New password (optional)' : 'Password'}
            </Label>
            <Input
              id="user-password"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              invalid={Boolean(errors.password)}
              {...register('password')}
            />
            {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            {!errors.password && (
              <p className="text-xs text-muted-foreground">
                Minimum 8 characters with an uppercase letter, a lowercase letter and a number.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="user-role">Role</Label>
              <Select
                value={role}
                onValueChange={(value) => setValue('role', value as UserRole, { shouldValidate: true })}
                disabled={isSelf}
              >
                <SelectTrigger id="user-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="USER">Member</SelectItem>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-status">Status</Label>
              <Select
                value={status}
                onValueChange={(value) =>
                  setValue('status', value as UserStatus, { shouldValidate: true })
                }
                disabled={isSelf}
              >
                <SelectTrigger id="user-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isSelf ? (
            <p className="text-xs text-muted-foreground">
              You cannot change your own role or status. Ask another administrator.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTION[role]}</p>
          )}

          <div className="space-y-2">
            <Label htmlFor="user-avatar">Avatar URL (optional)</Label>
            <Input
              id="user-avatar"
              placeholder="https://example.com/avatar.png"
              invalid={Boolean(errors.avatar)}
              {...register('avatar')}
            />
            {errors.avatar && <p className="text-sm text-destructive">{errors.avatar.message}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {isEditing ? 'Save changes' : 'Create user'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
