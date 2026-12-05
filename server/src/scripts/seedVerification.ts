/**
 * Creates deterministic, fictional Pakistani accounts for the API verification run.
 *
 * This script is deliberately opt-in and refuses to run in production.
 * It is intended for CI and disposable development databases only.
 *
 * Required:
 *   NODE_ENV=test
 *   VERIFY_SEED=true
 *   VERIFY_SEED_PASSWORD=<strong test-only password>
 */
import { connectDatabase, disconnectDatabase } from '../config/database';
import { env } from '../config/env';
import { User } from '../models/User';

const accounts = [
  { name: 'Muhammad Ahmed', email: 'admin@example.com', role: 'ADMIN' as const, location: 'Gulshan-e-Iqbal, Karachi, Pakistan' },
  { name: 'Ayesha Siddiqui', email: 'member@example.com', role: 'USER' as const, location: 'Johar Town, Lahore, Pakistan' },
  { name: 'Hassan Raza', email: 'viewer@example.com', role: 'VIEWER' as const, location: 'F-10, Islamabad, Pakistan' },
];

async function run(): Promise<void> {
  if (env.isProduction || process.env.VERIFY_SEED !== 'true') {
    throw new Error('Verification seeding is disabled. Set VERIFY_SEED=true in a non-production environment.');
  }

  const password = process.env.VERIFY_SEED_PASSWORD;
  if (!password || password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    throw new Error('VERIFY_SEED_PASSWORD must be at least 8 characters and contain upper/lowercase letters and a number.');
  }

  await connectDatabase();

  for (const account of accounts) {
    const existing = await User.findOne({ email: account.email }).select('+tokenVersion');
    if (existing) {
      existing.name = account.name;
      existing.role = account.role;
      existing.status = 'ACTIVE';
      existing.location = account.location;
      existing.password = password;
      existing.tokenVersion = (existing.tokenVersion ?? 0) + 1;
      await existing.save();
    } else {
      await User.create({
        ...account,
        password,
        status: 'ACTIVE',
      });
    }
    process.stdout.write(`Prepared verification account: ${account.role} <${account.email}>\n`);
  }
}

run()
  .then(async () => {
    await disconnectDatabase();
    process.exit(0);
  })
  .catch(async (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  });
