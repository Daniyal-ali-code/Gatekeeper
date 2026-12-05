/**
 * Bootstrap the first administrator.
 *
 * Self-registration only ever grants the configured default role (USER or
 * VIEWER), so a brand-new database has no way to produce an admin through the
 * application. This script fills that gap — it creates one real account, not
 * sample data.
 *
 * Usage:
 *   npm run create-admin -- --name "Muhammad Ahmed" --email admin@example.com --password 'S3cure!Pass'
 *
 * Or, to keep the password out of your shell history, set them in `.env`:
 *   ADMIN_NAME=Muhammad Ahmed
 *   ADMIN_EMAIL=admin@example.com
 *   ADMIN_PASSWORD=S3cure!Pass
 *   npm run create-admin
 *
 * Re-running with an existing email promotes that account to ADMIN and
 * reactivates it, rather than failing — handy if you lock yourself out.
 */
import { connectDatabase, disconnectDatabase } from '../config/database';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { User } from '../models/User';

interface AdminInput {
  name: string;
  email: string;
  password: string;
}

/** Parse `--flag value` pairs from argv. */
function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const value = argv[i + 1];
    if (value && !value.startsWith('--')) {
      args[key] = value;
      i += 1;
    }
  }
  return args;
}

function resolveInput(): AdminInput {
  const args = parseArgs(process.argv.slice(2));

  const name = args.name ?? env.ADMIN_NAME;
  const email = args.email ?? env.ADMIN_EMAIL;
  const password = args.password ?? env.ADMIN_PASSWORD;

  const missing = [
    !name && 'name',
    !email && 'email',
    !password && 'password',
  ].filter(Boolean);

  if (missing.length > 0) {
    throw new Error(
      `Missing ${missing.join(', ')}.\n\n` +
        `  npm run create-admin -- --name "Muhammad Ahmed" --email admin@example.com --password 'S3cure!Pass'\n\n` +
        `Or set ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in server/.env and re-run.`,
    );
  }

  return {
    name: name as string,
    email: (email as string).trim().toLowerCase(),
    password: password as string,
  };
}

/** Mirrors the password policy enforced by the API's Zod validators. */
function assertStrongPassword(password: string): void {
  const failures = [
    password.length < 8 && 'at least 8 characters',
    !/[a-z]/.test(password) && 'a lowercase letter',
    !/[A-Z]/.test(password) && 'an uppercase letter',
    !/\d/.test(password) && 'a number',
  ].filter(Boolean);

  if (failures.length > 0) {
    throw new Error(`Password must contain ${failures.join(', ')}.`);
  }
}

async function run(): Promise<void> {
  const input = resolveInput();
  assertStrongPassword(input.password);

  await connectDatabase();

  const existing = await User.findOne({ email: input.email }).select('+tokenVersion');

  if (existing) {
    // Promote instead of failing, so this doubles as a lockout recovery tool.
    existing.role = 'ADMIN';
    existing.status = 'ACTIVE';
    existing.password = input.password; // Re-hashed by the pre-save hook.
    existing.tokenVersion = (existing.tokenVersion ?? 0) + 1;
    await existing.save();

    logger.info(`Existing account ${existing.email} promoted to ADMIN and password reset.`);
    return;
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: input.password, // Hashed by the model's pre-save hook.
    role: 'ADMIN',
    status: 'ACTIVE',
  });

  logger.info(`Administrator created: ${user.name} <${user.email}>`);
}

run()
  .then(async () => {
    await disconnectDatabase();
    process.exit(0);
  })
  .catch(async (error: unknown) => {
    logger.error(error instanceof Error ? error.message : String(error));
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  });
