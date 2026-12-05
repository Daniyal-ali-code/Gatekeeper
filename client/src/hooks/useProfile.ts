import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toErrorMessage } from '@/services/api';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';

export function useUpdateProfile() {
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { name?: string; avatar?: string | null; location?: string }) =>
      authService.updateProfile(payload),
    onSuccess: (result) => {
      setUser(result.data.user);
      toast.success(result.message ?? 'Profile updated.');
      void queryClient.invalidateQueries({ queryKey: ['activity'] });
      void queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to update your profile.')),
  });
}

/**
 * Changing a password invalidates every existing token by design, so the
 * session is cleared and the caller is sent back to sign in.
 */
export function useChangePassword() {
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
      authService.changePassword(payload),
    onSuccess: (result) => {
      toast.success(result.message ?? 'Password changed. Please sign in again.');
      clearSession();
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to change your password.')),
  });
}
