import type { Request } from 'express';
import { Types } from 'mongoose';
import { GLOBAL_SETTINGS_KEY, Setting, type ISetting } from '../models/Setting';
import type { UpdateSettingsInput } from '../validators/setting.validator';
import { recordActivity } from './activity.service';

/** Reads the singleton settings document, creating it on first access. */
export async function getSettings(): Promise<ISetting> {
  const existing = await Setting.findOne({ key: GLOBAL_SETTINGS_KEY });
  if (existing) return existing;

  return Setting.create({ key: GLOBAL_SETTINGS_KEY });
}

export async function updateSettings(
  input: UpdateSettingsInput,
  actor: { id: string; name: string },
  req: Request,
): Promise<ISetting> {
  const settings = await getSettings();

  Object.assign(settings, input);
  settings.updatedBy = new Types.ObjectId(actor.id);
  await settings.save();

  await recordActivity({
    userId: actor.id,
    action: 'SETTINGS_UPDATED',
    resource: 'SETTINGS',
    resourceId: settings._id.toString(),
    description: `${actor.name} updated application settings`,
    metadata: { changed: Object.keys(input) },
    req,
  });

  return settings;
}
