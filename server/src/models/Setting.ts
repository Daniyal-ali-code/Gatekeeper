import { Schema, model, type Document, type Model, type Types } from 'mongoose';

/**
 * Application-wide settings. Persisted as a single document (`key: 'global'`)
 * so the admin Settings screen reads and writes real database state.
 */
export interface ISetting extends Document {
  _id: Types.ObjectId;
  key: string;
  appName: string;
  supportEmail: string;
  allowRegistration: boolean;
  defaultRole: 'USER' | 'VIEWER';
  maintenanceMode: boolean;
  sessionTimeoutMinutes: number;
  passwordMinLength: number;
  updatedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    appName: { type: String, required: true, default: 'Gatekeeper', trim: true, maxlength: 60 },
    supportEmail: { type: String, required: true, default: 'support@gatekeeper.test', lowercase: true, trim: true },
    allowRegistration: { type: Boolean, default: true },
    defaultRole: { type: String, enum: ['USER', 'VIEWER'], default: 'USER' },
    maintenanceMode: { type: Boolean, default: false },
    sessionTimeoutMinutes: { type: Number, default: 60, min: 5, max: 1440 },
    passwordMinLength: { type: Number, default: 8, min: 8, max: 64 },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.id;
        return ret;
      },
    },
  },
);

export const Setting: Model<ISetting> = model<ISetting>('Setting', settingSchema);

export const GLOBAL_SETTINGS_KEY = 'global';
