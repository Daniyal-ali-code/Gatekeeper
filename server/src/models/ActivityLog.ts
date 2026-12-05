import { Schema, model, type Document, type Model, type Types } from 'mongoose';

export const ACTIVITY_ACTIONS = [
  'LOGIN',
  'LOGOUT',
  'REGISTER',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_DELETED',
  'USER_ROLE_CHANGED',
  'USER_ACTIVATED',
  'USER_DEACTIVATED',
  'PASSWORD_CHANGED',
  'PASSWORD_RESET_REQUESTED',
  'PASSWORD_RESET_COMPLETED',
  'PROFILE_UPDATED',
  'SETTINGS_UPDATED',
] as const;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export const ACTIVITY_RESOURCES = ['AUTH', 'USER', 'SETTINGS', 'SYSTEM'] as const;
export type ActivityResource = (typeof ACTIVITY_RESOURCES)[number];

export interface IActivityLog extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  action: ActivityAction;
  resource: ActivityResource;
  resourceId?: string | null;
  description: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: { values: [...ACTIVITY_ACTIONS], message: '{VALUE} is not a supported action' },
      required: true,
      index: true,
    },
    resource: {
      type: String,
      enum: { values: [...ACTIVITY_RESOURCES], message: '{VALUE} is not a supported resource' },
      required: true,
      index: true,
    },
    resourceId: { type: String, default: null },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null },
    metadata: { type: Schema.Types.Mixed, default: null },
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

// Backs the activity feed (newest first) and the per-user activity view.
activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ action: 1, createdAt: -1 });

export const ActivityLog: Model<IActivityLog> = model<IActivityLog>('ActivityLog', activityLogSchema);
