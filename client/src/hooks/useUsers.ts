import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toErrorMessage } from '@/services/api';
import { userService, type CreateUserPayload, type UpdateUserPayload } from '@/services/user.service';
import { useAuthStore } from '@/store/auth.store';
import type { ListUsersParams, UserRole, UserStatus } from '@/types';

export const userKeys = {
  all: ['users'] as const,
  list: (params: ListUsersParams) => [...userKeys.all, 'list', params] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
};

export function useUsersQuery(params: ListUsersParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userService.list(params),
    // Keeps the previous page visible while the next one loads, so the table
    // doesn't collapse to a skeleton on every keystroke or page change.
    placeholderData: (previous) => previous,
    staleTime: 15_000,
  });
}

export function useUserQuery(id: string | undefined) {
  return useQuery({
    queryKey: userKeys.detail(id ?? ''),
    queryFn: () => userService.getById(id as string),
    enabled: Boolean(id),
  });
}

/**
 * Shared cache invalidation. Any user mutation can change the list, a detail
 * record, the dashboard counts and the audit feed — refresh all four.
 */
function useInvalidateUserData() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: userKeys.all });
    void queryClient.invalidateQueries({ queryKey: ['analytics'] });
    void queryClient.invalidateQueries({ queryKey: ['activity'] });
  };
}

export function useCreateUser() {
  const invalidate = useInvalidateUserData();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => userService.create(payload),
    onSuccess: (result) => {
      toast.success(result.message ?? 'User created.');
      invalidate();
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to create the user.')),
  });
}

export function useUpdateUser() {
  const invalidate = useInvalidateUserData();
  const currentUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      userService.update(id, payload),
    onSuccess: (result) => {
      toast.success(result.message ?? 'User updated.');
      // An admin editing their own record must see it reflected in the shell.
      if (currentUser && result.data.user._id === currentUser._id) setUser(result.data.user);
      invalidate();
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to update the user.')),
  });
}

export function useDeleteUser() {
  const invalidate = useInvalidateUserData();

  return useMutation({
    mutationFn: (id: string) => userService.remove(id),
    onSuccess: (result) => {
      toast.success(result.message ?? 'User deleted.');
      invalidate();
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to delete the user.')),
  });
}

export function useUpdateUserStatus() {
  const invalidate = useInvalidateUserData();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) =>
      userService.setStatus(id, status),
    onSuccess: (result) => {
      toast.success(result.message ?? 'Status updated.');
      invalidate();
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to change the status.')),
  });
}

export function useUpdateUserRole() {
  const invalidate = useInvalidateUserData();

  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) => userService.setRole(id, role),
    onSuccess: (result) => {
      toast.success(result.message ?? 'Role updated.');
      invalidate();
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to change the role.')),
  });
}
