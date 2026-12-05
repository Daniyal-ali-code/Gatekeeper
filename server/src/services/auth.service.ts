import type { Request } from 'express';
import { logger } from '../config/logger';
import { User, type IUser } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { createResetToken, hashResetToken, signAccessToken } from '../utils/jwt';
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '../validators/auth.validator';
import { recordActivity } from './activity.service';
import { getSettings } from './setting.service';

export interface AuthResult {
  user: IUser;
  token: string;
}

function issueToken(user: IUser): string {
  return signAccessToken({ sub: user._id.toString(), role: user.role, email: user.email, ver: user.tokenVersion ?? 0 });
}

export async function register(input: RegisterInput, req: Request): Promise<AuthResult> {
  const settings = await getSettings();
  if (!settings.allowRegistration) {
    throw ApiError.forbidden('Self-registration is currently disabled. Please contact an administrator.');
  }

  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw ApiError.conflict('An account with this email address already exists.');
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: input.password, // Hashed by the model's pre-save hook.
    role: settings.defaultRole,
    status: 'ACTIVE',
  });

  await recordActivity({
    userId: user._id,
    action: 'REGISTER',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    description: `${user.name} created an account`,
    req,
  });

  return { user, token: issueToken(user) };
}

export async function login(input: LoginInput, req: Request): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email }).select('+password +tokenVersion');

  // Identical message for "no such user" and "wrong password" so the endpoint
  // cannot be used to enumerate which email addresses are registered.
  const invalidCredentials = ApiError.unauthorized('Invalid email or password.');
  if (!user) throw invalidCredentials;

  const passwordMatches = await user.comparePassword(input.password);
  if (!passwordMatches) throw invalidCredentials;

  if (user.status === 'INACTIVE') {
    throw ApiError.forbidden('Your account has been deactivated. Please contact an administrator.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await recordActivity({
    userId: user._id,
    action: 'LOGIN',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    description: `${user.name} signed in`,
    req,
  });

  user.password = '';
  return { user, token: issueToken(user) };
}

export async function logout(userId: string, name: string, req: Request): Promise<void> {
  await recordActivity({
    userId,
    action: 'LOGOUT',
    resource: 'AUTH',
    resourceId: userId,
    description: `${name} signed out`,
    req,
  });
}

export async function getCurrentUser(userId: string): Promise<IUser> {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('Account not found.');
  return user;
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
  req: Request,
): Promise<IUser> {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('Account not found.');

  if (input.name !== undefined) user.name = input.name;
  if (input.avatar !== undefined) user.avatar = input.avatar || null;
  if (input.location !== undefined) user.location = input.location;

  await user.save();

  await recordActivity({
    userId: user._id,
    action: 'PROFILE_UPDATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    description: `${user.name} updated their profile`,
    req,
  });

  return user;
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
  req: Request,
): Promise<void> {
  const user = await User.findById(userId).select('+password +tokenVersion');
  if (!user) throw ApiError.notFound('Account not found.');

  const matches = await user.comparePassword(input.currentPassword);
  if (!matches) {
    throw ApiError.badRequest('Your current password is incorrect.', [
      { field: 'currentPassword', message: 'Your current password is incorrect.' },
    ]);
  }

  user.password = input.newPassword; // Re-hashed by the pre-save hook.
  user.tokenVersion = (user.tokenVersion ?? 0) + 1; // Revoke every session issued before this password change.
  await user.save();

  await recordActivity({
    userId: user._id,
    action: 'PASSWORD_CHANGED',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    description: `${user.name} changed their password`,
    req,
  });
}

export interface ForgotPasswordResult {
  /**
   * Only populated outside production. In a real deployment this token is
   * emailed to the user and never returned over the API — the delivery hook is
   * the single integration point below.
   */
  devResetToken?: string;
}

export async function forgotPassword(email: string, req: Request): Promise<ForgotPasswordResult> {
  const user = await User.findOne({ email });

  // Always respond as if it succeeded — do not leak whether the email exists.
  if (!user || user.status === 'INACTIVE') return {};

  const { rawToken, hashedToken, expiresAt } = createResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = expiresAt;
  await user.save({ validateBeforeSave: false });

  await recordActivity({
    userId: user._id,
    action: 'PASSWORD_RESET_REQUESTED',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    description: `${user.name} requested a password reset`,
    req,
  });

  // --- Email delivery integration point -----------------------------------
  // Wire an email provider (SES / SendGrid / Postmark) here:
  //   await mailer.sendPasswordReset(user.email, `${env.CLIENT_URL}/reset-password?token=${rawToken}`);
  // Until one is configured, the token is logged server-side and returned in
  // non-production so the reset flow is fully exercisable end to end.
  logger.info(`Password reset token issued for ${user.email}`, { expiresAt });

  return process.env.NODE_ENV === 'production' ? {} : { devResetToken: rawToken };
}

export async function resetPassword(input: ResetPasswordInput, req: Request): Promise<void> {
  const hashedToken = hashResetToken(input.token);

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires +tokenVersion');

  if (!user) {
    throw ApiError.badRequest('This password reset link is invalid or has expired.');
  }

  user.password = input.password;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1; // Revoke every session issued before the reset.
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  await recordActivity({
    userId: user._id,
    action: 'PASSWORD_RESET_COMPLETED',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    description: `${user.name} reset their password`,
    req,
  });
}
