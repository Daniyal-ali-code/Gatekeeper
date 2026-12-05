import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROLE_DESCRIPTION } from '@/lib/constants';
import type { User, UserRole } from '@/types';

interface ChangeRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  submitting?: boolean;
  onConfirm: (id: string, role: UserRole) => void;
}

/** Dedicated confirmation for role changes — a privilege escalation path. */
export function ChangeRoleDialog({
  open,
  onOpenChange,
  user,
  submitting = false,
  onConfirm,
}: ChangeRoleDialogProps) {
  const [role, setRole] = useState<UserRole>('USER');

  useEffect(() => {
    if (open && user) setRole(user.role);
  }, [open, user]);

  if (!user) return null;

  const unchanged = role === user.role;
  const promotingToAdmin = role === 'ADMIN' && user.role !== 'ADMIN';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change role</DialogTitle>
          <DialogDescription>
            Choose a new role for <span className="font-medium text-foreground">{user.name}</span>.
            This takes effect immediately on their next request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="change-role">Role</Label>
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
              <SelectTrigger id="change-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="USER">Member</SelectItem>
                <SelectItem value="VIEWER">Viewer</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTION[role]}</p>
          </div>

          {promotingToAdmin && (
            <Alert variant="warning">
              <AlertTriangle />
              <AlertDescription>
                Administrators can manage every account, change roles and delete data. Grant this
                only to people who need it.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={() => onConfirm(user._id, role)}
            loading={submitting}
            disabled={unchanged}
          >
            {unchanged ? 'No change' : 'Change role'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
