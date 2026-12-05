import { request, requestWithMessage } from './api';
import type { AppSettings, PublicSettings } from '@/types';

export type UpdateSettingsPayload = Partial<
  Pick<
    AppSettings,
    | 'appName'
    | 'supportEmail'
    | 'allowRegistration'
    | 'defaultRole'
    | 'maintenanceMode'
    | 'sessionTimeoutMinutes'
    | 'passwordMinLength'
  >
>;

export const settingService = {
  /** Unauthenticated subset used by the public site and register screen. */
  getPublic(): Promise<PublicSettings> {
    return request<PublicSettings>({ url: '/settings/public', method: 'GET' });
  },

  get() {
    return request<{ settings: AppSettings }>({ url: '/settings', method: 'GET' });
  },

  update(payload: UpdateSettingsPayload) {
    return requestWithMessage<{ settings: AppSettings }>({
      url: '/settings',
      method: 'PATCH',
      data: payload,
    });
  },
};
