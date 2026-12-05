import crypto from 'crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { CookieOptions, Response } from 'express';
import { env } from '../config/env';
import type { UserRole } from '../models/User';

export interface JwtPayload {
  sub: string;
  role: UserRole;
  email: string;
  ver: number;
}

export function signAccessToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: 'Gatekeeper',
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET, { issuer: 'Gatekeeper' }) as JwtPayload;
}

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    // `secure` requires HTTPS; keep it off for local http:// development.
    secure: env.isProduction,
    // `none` is required for cross-site cookies in production (separate domains).
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: expiresInMs(env.JWT_EXPIRES_IN),
  };
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(env.JWT_COOKIE_NAME, token, cookieOptions());
}

export function clearAuthCookie(res: Response): void {
  const { maxAge: _maxAge, ...rest } = cookieOptions();
  res.clearCookie(env.JWT_COOKIE_NAME, rest);
}

/** Create a reset token: the raw value is emailed, only its hash is stored. */
export function createResetToken(): { rawToken: string; hashedToken: string; expiresAt: Date } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + env.RESET_TOKEN_EXPIRES_IN_MINUTES * 60 * 1000);
  return { rawToken, hashedToken, expiresAt };
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/** Convert a `7d` / `12h` / `30m` / `3600` style duration into milliseconds. */
function expiresInMs(value: string): number {
  const match = /^(\d+)\s*([smhdw])?$/i.exec(value.trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;

  const amount = Number(match[1]);
  const unit = (match[2] ?? 's').toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] ?? 1000);
}
