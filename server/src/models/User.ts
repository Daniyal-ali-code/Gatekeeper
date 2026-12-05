import bcrypt from 'bcryptjs';
import { Schema, model, type Document, type Model, type Types } from 'mongoose';

export const USER_ROLES = ['ADMIN', 'USER', 'VIEWER'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

const BCRYPT_ROUNDS = 12;

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string | null;
  location?: string;
  status: UserStatus;
  lastLogin?: Date | null;
  passwordChangedAt?: Date | null;
  tokenVersion?: number;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

export interface IUserModel extends Model<IUser> {
  hashPassword(plain: string): Promise<string>;
}

const userSchema = new Schema<IUser, IUserModel>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      // Never ship the hash to a caller by accident — must be opted in with
      // `.select('+password')`.
      select: false,
    },
    role: {
      type: String,
      enum: { values: [...USER_ROLES], message: '{VALUE} is not a supported role' },
      default: 'USER',
      index: true,
    },
    avatar: {
      type: String,
      default: null,
      trim: true,
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Location must be at most 120 characters'],
    },
    status: {
      type: String,
      enum: { values: [...USER_STATUSES], message: '{VALUE} is not a supported status' },
      default: 'ACTIVE',
      index: true,
    },
    lastLogin: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
    tokenVersion: { type: Number, default: 0, min: 0, select: false },
    resetPasswordToken: { type: String, default: null, select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        // Defence in depth: strip every secret from any serialised user.
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        delete ret.tokenVersion;
        delete ret.id;
        return ret;
      },
    },
  },
);

// Compound index backing the default admin list view (filter + sort).
userSchema.index({ role: 1, status: 1, createdAt: -1 });
// Supports sorting by name and prefix-anchored search in the users table.
userSchema.index({ name: 1 });
// Sparse lookup index for the password-reset flow.
userSchema.index({ resetPasswordToken: 1 }, { sparse: true });

userSchema.pre('save', async function hashPasswordOnSave(next) {
  if (!this.isModified('password')) return next();

  this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);

  // Skip the stamp on document creation so freshly issued tokens stay valid.
  // The one-second backdate matters: a JWT's `iat` claim is whole seconds, so a
  // token minted in the same second as the change would otherwise look older
  // than the change and be rejected immediately after a successful reset.
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);

  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

userSchema.statics.hashPassword = function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
};

export const User = model<IUser, IUserModel>('User', userSchema);
