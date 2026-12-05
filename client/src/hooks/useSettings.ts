import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toErrorMessage } from '@/services/api';
import { settingService, type UpdateSettingsPayload } from '@/services/setting.service';

export const settingKeys = {
  all: ['settings'] as const,
  detail: () => [...settingKeys.all, 'detail'] as const,
  public: () => [...settingKeys.all, 'public'] as const,
};

export function useSettingsQuery() {
  return useQuery({
    queryKey: settingKeys.detail(),
    queryFn: () => settingService.get(),
    staleTime: 60_000,
  });
}

/** Unauthenticated settings used by the public site and register screen. */
export function usePublicSettingsQuery() {
  return useQuery({
    queryKey: settingKeys.public(),
    queryFn: () => settingService.getPublic(),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateSettingsPayload) => settingService.update(payload),
    onSuccess: (result) => {
      toast.success(result.message ?? 'Settings saved.');
      void queryClient.invalidateQueries({ queryKey: settingKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['activity'] });
    },
    onError: (error) => toast.error(toErrorMessage(error, 'Unable to save settings.')),
  });
}
