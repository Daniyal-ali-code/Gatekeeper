/**
 * End-to-end API verification.
 *
 * Exercises the running server the way a client would: authentication, RBAC
 * boundaries for all three roles, CRUD with persistence, analytics, activity
 * logging, pagination, password flows and security headers.
 *
 *   npm run dev:server     # in one terminal
 *   npm run verify         # in another
 *
 * It creates and deletes throwaway accounts as it runs, so point it at a
 * development database — never production.
 *
 * Requires one existing account per role. Supply their credentials as
 * environment variables (there are deliberately no built-in defaults):
 *
 *   VERIFY_ADMIN_EMAIL / VERIFY_ADMIN_PASSWORD
 *   VERIFY_USER_EMAIL  / VERIFY_USER_PASSWORD
 *   VERIFY_VIEWER_EMAIL / VERIFY_VIEWER_PASSWORD
 *
 * Bootstrap the admin with `npm run create-admin`, then create the member and
 * viewer accounts from the admin portal.
 *
 * Override the target with API_URL, e.g.
 *   API_URL=http://localhost:5000/api/v1 npm run verify
 */
const BASE = process.env.API_URL || 'http://localhost:5000/api/v1';

const ACCOUNTS = {
  admin: { email: process.env.VERIFY_ADMIN_EMAIL, password: process.env.VERIFY_ADMIN_PASSWORD },
  user: { email: process.env.VERIFY_USER_EMAIL, password: process.env.VERIFY_USER_PASSWORD },
  viewer: { email: process.env.VERIFY_VIEWER_EMAIL, password: process.env.VERIFY_VIEWER_PASSWORD },
};

const missing = Object.entries(ACCOUNTS)
  .filter(([, account]) => !account.email || !account.password)
  .map(([role]) => `VERIFY_${role.toUpperCase()}_EMAIL / VERIFY_${role.toUpperCase()}_PASSWORD`);

if (missing.length > 0) {
  console.error(
    `Missing credentials for the verification run:\n` +
      missing.map((entry) => `  - ${entry}`).join('\n') +
      `\n\nSet them in the environment, then re-run. See the header of this file.`,
  );
  process.exit(1);
}

let pass = 0;
let fail = 0;
let skipped = 0;
const failures = [];

function check(label, condition, detail = '') {
  if (condition) {
    pass += 1;
    console.log(`  PASS  ${label}`);
  } else {
    fail += 1;
    failures.push(`${label} ${detail}`);
    console.log(`  FAIL  ${label} ${detail}`);
  }
}

/** Some assertions need a populated directory; report rather than fail. */
function skip(label, reason) {
  skipped += 1;
  console.log(`  SKIP  ${label} (${reason})`);
}

async function call(path, { method = 'GET', body, cookie, authorization } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  if (authorization) headers.Authorization = authorization;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  return { status: res.status, json, setCookie: res.headers.get('set-cookie') };
}

async function login(email, password) {
  const res = await call('/auth/login', { method: 'POST', body: { email, password } });
  if (res.status !== 200) throw new Error(`login ${email} failed: ${res.status} ${JSON.stringify(res.json)}`);
  return {
    cookie: (res.setCookie || '').split(';')[0],
    user: res.json.data.user,
    setCookie: res.setCookie,
    tokenReturned: Boolean(res.json?.data?.token),
  };
}

const section = (name) => console.log(`\n=== ${name} ===`);

// --------------------------------------------------------------------------
section('Health');
{
  const res = await call('/health');
  check('GET /health → 200', res.status === 200, `got ${res.status}`);
  check('database reports connected', res.json?.data?.database === 'connected');
}

section('Authentication');
let admin, user, viewer;
let cookieName;
{
  const bad = await call('/auth/login', { method: 'POST', body: { email: ACCOUNTS.admin.email, password: 'DefinitelyWrong@1' } });
  check('login with wrong password → 401', bad.status === 401, `got ${bad.status}`);
  check('error message does not leak which field was wrong', bad.json?.message === 'Invalid email or password.', bad.json?.message);

  const nosuch = await call('/auth/login', { method: 'POST', body: { email: 'ghost@example.com', password: 'Whatever@1' } });
  check('login unknown email → 401 (no user enumeration)', nosuch.status === 401 && nosuch.json?.message === 'Invalid email or password.');

  const invalid = await call('/auth/login', { method: 'POST', body: { email: 'not-an-email', password: '' } });
  check('malformed login → 422 validation', invalid.status === 422, `got ${invalid.status}`);
  check('validation returns field errors', Array.isArray(invalid.json?.errors) && invalid.json.errors.length > 0);

  admin = await login(ACCOUNTS.admin.email, ACCOUNTS.admin.password);
  user = await login(ACCOUNTS.user.email, ACCOUNTS.user.password);
  viewer = await login(ACCOUNTS.viewer.email, ACCOUNTS.viewer.password);
  cookieName = admin.cookie.split('=')[0];
  check('admin login → session cookie issued', Boolean(admin.cookie));
  check('access token is not exposed in the login response', !admin.tokenReturned);
  check('admin login sets httpOnly cookie', admin.cookie.startsWith(`${cookieName}=`) && /HttpOnly/i.test(admin.setCookie || ''));
  check('roles are correct', admin.user.role === 'ADMIN' && user.user.role === 'USER' && viewer.user.role === 'VIEWER');
  check('password hash never returned', admin.user.password === undefined);
  check('session version is never returned', admin.user.tokenVersion === undefined);

  const me = await call('/auth/me', { cookie: admin.cookie });
  check('GET /auth/me with the session cookie → 200', me.status === 200, `got ${me.status}`);
  check('/auth/me returns the right identity', me.json?.data?.user?.email === ACCOUNTS.admin.email);
  const profile = await call('/auth/profile', {
    method: 'PATCH',
    cookie: user.cookie,
    body: { name: 'Ayesha Siddiqui', location: 'Gulshan-e-Iqbal, Karachi, Pakistan' },
  });
  check('USER PATCH /auth/profile → 200', profile.status === 200, `got ${profile.status}`);
  check('personal profile location is saved', profile.json?.data?.user?.location === 'Gulshan-e-Iqbal, Karachi, Pakistan');
  const refreshedProfile = await call('/auth/me', { cookie: user.cookie });
  check('profile changes persist after a fresh request', refreshedProfile.json?.data?.user?.location === 'Gulshan-e-Iqbal, Karachi, Pakistan');

  const bearerOnly = await call('/auth/me', { authorization: 'Bearer garbage.token.value' });
  check('Authorization header alone is rejected → 401', bearerOnly.status === 401, `got ${bearerOnly.status}`);

  const noAuth = await call('/auth/me');
  check('GET /auth/me without credentials → 401', noAuth.status === 401, `got ${noAuth.status}`);

  const badCookie = await call('/auth/me', { cookie: `${cookieName}=garbage.token.value` });
  check('GET /auth/me with an invalid session cookie → 401', badCookie.status === 401, `got ${badCookie.status}`);
}

section('Registration');
let registered;
{
  const email = `smoke.${Date.now()}@example.com`;
  const res = await call('/auth/register', {
    method: 'POST',
    body: { name: 'Amina Khan', email, password: 'Smoke@1234', confirmPassword: 'Smoke@1234' },
  });
  check('POST /auth/register → 201', res.status === 201, `got ${res.status} ${JSON.stringify(res.json)}`);
  check('new account defaults to USER role', res.json?.data?.user?.role === 'USER');
  registered = { email, cookie: (res.setCookie || '').split(';')[0], id: res.json?.data?.user?._id };
  check('registration does not expose the access token in JSON', res.json?.data?.token === undefined);

  const dup = await call('/auth/register', {
    method: 'POST',
    body: { name: 'Dup', email, password: 'Smoke@1234', confirmPassword: 'Smoke@1234' },
  });
  check('duplicate email → 409 conflict', dup.status === 409, `got ${dup.status}`);

  const weak = await call('/auth/register', {
    method: 'POST',
    body: { name: 'Weak', email: `w.${Date.now()}@example.com`, password: 'weak', confirmPassword: 'weak' },
  });
  check('weak password → 422 validation', weak.status === 422, `got ${weak.status}`);
}

section('RBAC — user list reads');
{
  const asAdmin = await call('/users', { cookie: admin.cookie });
  check('ADMIN GET /users → 200', asAdmin.status === 200, `got ${asAdmin.status}`);
  check('user list is paginated', typeof asAdmin.json?.pagination?.total === 'number');
  check('listed users carry no password field', asAdmin.json?.data?.every((u) => u.password === undefined));

  const asViewer = await call('/users', { cookie: viewer.cookie });
  check('VIEWER GET /users → 200', asViewer.status === 200, `got ${asViewer.status}`);

  const asUser = await call('/users', { cookie: user.cookie });
  check('USER GET /users → 403 forbidden', asUser.status === 403, `got ${asUser.status}`);

  const anon = await call('/users');
  check('anonymous GET /users → 401', anon.status === 401, `got ${anon.status}`);
}

section('RBAC — mutations are admin-only');
{
  const payload = { name: 'Hacker', email: `hack.${Date.now()}@example.com`, password: 'Hack@1234', role: 'ADMIN', status: 'ACTIVE' };

  const viewerCreate = await call('/users', { method: 'POST', cookie: viewer.cookie, body: payload });
  check('VIEWER POST /users → 403', viewerCreate.status === 403, `got ${viewerCreate.status}`);

  const userCreate = await call('/users', { method: 'POST', cookie: user.cookie, body: payload });
  check('USER POST /users → 403', userCreate.status === 403, `got ${userCreate.status}`);

  const viewerDelete = await call(`/users/${registered.id}`, { method: 'DELETE', cookie: viewer.cookie });
  check('VIEWER DELETE /users/:id → 403', viewerDelete.status === 403, `got ${viewerDelete.status}`);

  const viewerRole = await call(`/users/${registered.id}/role`, { method: 'PATCH', cookie: viewer.cookie, body: { role: 'ADMIN' } });
  check('VIEWER PATCH /users/:id/role → 403', viewerRole.status === 403, `got ${viewerRole.status}`);

  const viewerStatus = await call(`/users/${registered.id}/status`, { method: 'PATCH', cookie: viewer.cookie, body: { status: 'INACTIVE' } });
  check('VIEWER PATCH /users/:id/status → 403', viewerStatus.status === 403, `got ${viewerStatus.status}`);

  const viewerSettings = await call('/settings', { method: 'PATCH', cookie: viewer.cookie, body: { appName: 'Pwned' } });
  check('VIEWER PATCH /settings → 403', viewerSettings.status === 403, `got ${viewerSettings.status}`);

  const userSettings = await call('/settings', { method: 'PATCH', cookie: user.cookie, body: { appName: 'Pwned' } });
  check('USER PATCH /settings → 403', userSettings.status === 403, `got ${userSettings.status}`);
}

section('RBAC — self access');
{
  const own = await call(`/users/${user.user._id}`, { cookie: user.cookie });
  check('USER GET own /users/:id → 200', own.status === 200, `got ${own.status}`);

  const other = await call(`/users/${admin.user._id}`, { cookie: user.cookie });
  check("USER GET another user's record → 403", other.status === 403, `got ${other.status}`);

  const viewerReadsAny = await call(`/users/${admin.user._id}`, { cookie: viewer.cookie });
  check('VIEWER GET any /users/:id → 200', viewerReadsAny.status === 200, `got ${viewerReadsAny.status}`);
}

section('Admin CRUD');
let createdId;
{
  const email = `crud.${Date.now()}@example.com`;
  const created = await call('/users', {
    method: 'POST', cookie: admin.cookie,
    body: { name: 'Bilal Ahmed', email, password: 'Crud@1234', role: 'USER', status: 'ACTIVE', location: 'DHA Phase 6, Karachi, Pakistan' },
  });
  check('ADMIN POST /users → 201', created.status === 201, `got ${created.status} ${JSON.stringify(created.json)}`);
  createdId = created.json?.data?.user?._id;

  const updated = await call(`/users/${createdId}`, { method: 'PATCH', cookie: admin.cookie, body: { name: 'Bilal Ahmed Khan', location: 'Clifton, Karachi, Pakistan' } });
  check('ADMIN PATCH /users/:id → 200', updated.status === 200, `got ${updated.status}`);
  check('update persisted', updated.json?.data?.user?.name === 'Bilal Ahmed Khan' && updated.json?.data?.user?.location === 'Clifton, Karachi, Pakistan');

  const beforeAdminReset = await login(email, 'Crud@1234');
  const adminPasswordReset = await call(`/users/${createdId}`, {
    method: 'PATCH', cookie: admin.cookie, body: { password: 'AdminReset@1234' },
  });
  check('ADMIN can reset another user password → 200', adminPasswordReset.status === 200, `got ${adminPasswordReset.status}`);
  const revokedByAdmin = await call('/auth/me', { cookie: beforeAdminReset.cookie });
  check('administrator password reset revokes the old session → 401', revokedByAdmin.status === 401, `got ${revokedByAdmin.status}`);
  const afterAdminReset = await login(email, 'AdminReset@1234');
  check('user can sign in with the administrator-reset password', Boolean(afterAdminReset.cookie));

  const roled = await call(`/users/${createdId}/role`, { method: 'PATCH', cookie: admin.cookie, body: { role: 'VIEWER' } });
  check('ADMIN PATCH /users/:id/role → 200', roled.status === 200, `got ${roled.status}`);
  check('role change persisted', roled.json?.data?.user?.role === 'VIEWER');

  const deact = await call(`/users/${createdId}/status`, { method: 'PATCH', cookie: admin.cookie, body: { status: 'INACTIVE' } });
  check('ADMIN PATCH /users/:id/status → 200', deact.status === 200, `got ${deact.status}`);
  check('status change persisted', deact.json?.data?.user?.status === 'INACTIVE');

  // Persistence: re-read from the database through a fresh request.
  const reread = await call(`/users/${createdId}`, { cookie: admin.cookie });
  check('changes persisted in MongoDB', reread.json?.data?.user?.name === 'Bilal Ahmed Khan' && reread.json?.data?.user?.status === 'INACTIVE' && reread.json?.data?.user?.location === 'Clifton, Karachi, Pakistan');

  const badId = await call('/users/not-a-valid-id', { cookie: admin.cookie });
  check('invalid ObjectId → 422', badId.status === 422, `got ${badId.status}`);

  const missing = await call('/users/507f1f77bcf86cd799439011', { cookie: admin.cookie });
  check('unknown id → 404', missing.status === 404, `got ${missing.status}`);
}

section('Deactivated accounts are locked out');
{
  const target = await call(`/users/${createdId}`, { cookie: admin.cookie });
  const email = target.json?.data?.user?.email;
  const res = await call('/auth/login', { method: 'POST', body: { email, password: 'AdminReset@1234' } });
  check('INACTIVE user login → 403', res.status === 403, `got ${res.status}`);
}

section('Self-protection guard rails');
{
  const selfDelete = await call(`/users/${admin.user._id}`, { method: 'DELETE', cookie: admin.cookie });
  check('admin cannot delete self → 400', selfDelete.status === 400, `got ${selfDelete.status}`);

  const selfRole = await call(`/users/${admin.user._id}/role`, { method: 'PATCH', cookie: admin.cookie, body: { role: 'USER' } });
  check('admin cannot demote self → 400', selfRole.status === 400, `got ${selfRole.status}`);

  const selfStatus = await call(`/users/${admin.user._id}/status`, { method: 'PATCH', cookie: admin.cookie, body: { status: 'INACTIVE' } });
  check('admin cannot deactivate self → 400', selfStatus.status === 400, `got ${selfStatus.status}`);
}

section('Delete');
{
  const del = await call(`/users/${createdId}`, { method: 'DELETE', cookie: admin.cookie });
  check('ADMIN DELETE /users/:id → 200', del.status === 200, `got ${del.status}`);

  const gone = await call(`/users/${createdId}`, { cookie: admin.cookie });
  check('deleted user is gone → 404', gone.status === 404, `got ${gone.status}`);
}

section('Analytics come from the database');
{
  const anon = await call('/analytics/overview');
  check('anonymous /analytics/overview → 401', anon.status === 401, `got ${anon.status}`);

  const forUser = await call('/analytics/overview', { cookie: user.cookie });
  check('USER /analytics/overview → 403', forUser.status === 403, `got ${forUser.status}`);

  const res = await call('/analytics/overview', { cookie: admin.cookie });
  check('ADMIN /analytics/overview → 200', res.status === 200, `got ${res.status}`);

  const s = res.json?.data?.stats;
  check('stats include real totals', typeof s?.totalUsers === 'number' && s.totalUsers > 0, JSON.stringify(s));
  check('role counts sum to total', s.adminCount + s.userCount + s.viewerCount === s.totalUsers, `${s.adminCount}+${s.userCount}+${s.viewerCount} vs ${s.totalUsers}`);
  check('status counts sum to total', s.activeUsers + s.inactiveUsers === s.totalUsers);
  check('growth series is dense (30 points)', res.json?.data?.userGrowth?.length === 30, `got ${res.json?.data?.userGrowth?.length}`);
  check('login activity series present (14 points)', res.json?.data?.loginActivity?.length === 14);
  check('recent users populated', Array.isArray(res.json?.data?.recentUsers) && res.json.data.recentUsers.length > 0);
  check('recent activity populated with user refs', res.json?.data?.recentActivity?.[0]?.user?.name !== undefined);

  const viewerAnalytics = await call('/analytics/overview', { cookie: viewer.cookie });
  check('VIEWER /analytics/overview → 200 (read-only allowed)', viewerAnalytics.status === 200, `got ${viewerAnalytics.status}`);

  const mine = await call('/analytics/me', { cookie: user.cookie });
  check('USER /analytics/me → 200', mine.status === 200, `got ${mine.status}`);
  check('personal dashboard has real figures', typeof mine.json?.data?.totalActions === 'number');
}

section('Activity logging');
{
  const forUser = await call('/activity', { cookie: user.cookie });
  check('USER GET /activity → 403', forUser.status === 403, `got ${forUser.status}`);

  const asViewer = await call('/activity', { cookie: viewer.cookie });
  check('VIEWER GET /activity → 200 (read-only)', asViewer.status === 200, `got ${asViewer.status}`);

  const res = await call('/activity?limit=50', { cookie: admin.cookie });
  check('ADMIN GET /activity → 200', res.status === 200, `got ${res.status}`);

  const items = res.json?.data ?? [];
  check('activity feed is populated', items.length > 0);
  check('activity entries reference a user document', items[0]?.user?.name !== undefined);

  // The CRUD block above must have produced audit rows.
  const descriptions = items.map((i) => i.description).join(' | ');
  check('user creation was logged', /created user Bilal Ahmed/.test(descriptions), descriptions.slice(0, 200));
  check('user deletion was logged', /deleted user/.test(descriptions));
  check('role change was logged', /changed .*role from USER to VIEWER/.test(descriptions));

  const loginFiltered = await call('/activity?action=LOGIN&limit=5', { cookie: admin.cookie });
  check('activity filter by action works', loginFiltered.json?.data?.every((i) => i.action === 'LOGIN'));

  const mine = await call('/activity/me', { cookie: user.cookie });
  check('USER GET /activity/me → 200', mine.status === 200, `got ${mine.status}`);
  check('own activity is scoped to the caller', mine.json?.data?.length > 0);
}

section('Search, filter, sort, pagination');
{
  const all = await call('/users?limit=100', { cookie: admin.cookie });
  const directory = all.json?.data ?? [];
  const total = all.json?.pagination?.total ?? 0;

  // Search using a term taken from the live directory rather than a fixture,
  // so this works against any database.
  const sample = directory[0];
  if (sample) {
    const term = sample.name.split(' ')[0];
    const search = await call(`/users?search=${encodeURIComponent(term)}`, { cookie: admin.cookie });
    check(
      'search matches by name',
      search.json?.data?.some((u) => u.name.toLowerCase().includes(term.toLowerCase())),
      `term "${term}" returned ${search.json?.data?.length} rows`,
    );
  } else {
    skip('search matches by name', 'directory is empty');
  }

  const byRole = await call('/users?role=ADMIN&limit=100', { cookie: admin.cookie });
  check(
    'filter by role',
    byRole.json?.data?.every((u) => u.role === 'ADMIN') && byRole.json.data.length > 0,
    `got ${byRole.json?.data?.length} rows`,
  );

  const byStatus = await call('/users?status=ACTIVE&limit=100', { cookie: admin.cookie });
  check(
    'filter by status',
    byStatus.json?.data?.every((u) => u.status === 'ACTIVE') && byStatus.json.data.length > 0,
  );

  const sorted = await call('/users?sortBy=name&sortOrder=asc&limit=100', { cookie: admin.cookie });
  const names = sorted.json?.data?.map((u) => u.name) ?? [];
  check('sort by name asc', JSON.stringify(names) === JSON.stringify([...names].sort((a, b) => a.localeCompare(b))));

  if (total >= 4) {
    const size = 2;
    const p1 = await call(`/users?page=1&limit=${size}`, { cookie: admin.cookie });
    const p2 = await call(`/users?page=2&limit=${size}`, { cookie: admin.cookie });
    check('pagination returns the requested page size', p1.json?.data?.length === size && p2.json?.data?.length === size);
    check('pages do not overlap', !p1.json.data.some((a) => p2.json.data.some((b) => a._id === b._id)));
    check(
      'pagination metadata is coherent',
      p1.json.pagination.page === 1 && p1.json.pagination.hasNextPage === true && p2.json.pagination.hasPrevPage === true,
    );
  } else {
    skip('pagination checks', `needs at least 4 users, found ${total}`);
  }

  const overLimit = await call('/users?limit=5000', { cookie: admin.cookie });
  check('limit is capped → 422', overLimit.status === 422, `got ${overLimit.status}`);
}

section('Password flows');
{
  const forgot = await call('/auth/forgot-password', { method: 'POST', body: { email: registered.email } });
  check('POST /auth/forgot-password → 200', forgot.status === 200, `got ${forgot.status}`);
  const resetToken = forgot.json?.data?.devResetToken;
  check('dev reset token issued', Boolean(resetToken));

  const unknown = await call('/auth/forgot-password', { method: 'POST', body: { email: 'nobody@example.com' } });
  check('forgot-password for unknown email → 200 (no enumeration)', unknown.status === 200);
  check('no token issued for unknown email', !unknown.json?.data?.devResetToken);

  const badReset = await call('/auth/reset-password', { method: 'POST', body: { token: 'bogus', password: 'Fresh@1234', confirmPassword: 'Fresh@1234' } });
  check('reset with bad token → 400', badReset.status === 400, `got ${badReset.status}`);

  const reset = await call('/auth/reset-password', { method: 'POST', body: { token: resetToken, password: 'Fresh@1234', confirmPassword: 'Fresh@1234' } });
  check('POST /auth/reset-password → 200', reset.status === 200, `got ${reset.status} ${JSON.stringify(reset.json)}`);

  const relogin = await call('/auth/login', { method: 'POST', body: { email: registered.email, password: 'Fresh@1234' } });
  check('login works with the new password', relogin.status === 200, `got ${relogin.status}`);

  const oldPassword = await call('/auth/login', { method: 'POST', body: { email: registered.email, password: 'Smoke@1234' } });
  check('old password no longer works → 401', oldPassword.status === 401, `got ${oldPassword.status}`);

  const staleSession = await call('/auth/me', { cookie: registered.cookie });
  check('session issued before the reset is rejected → 401', staleSession.status === 401, `got ${staleSession.status}`);

  const changed = await call('/auth/change-password', {
    method: 'POST', cookie: (relogin.setCookie || '').split(';')[0],
    body: { currentPassword: 'Fresh@1234', newPassword: 'Changed@1234', confirmPassword: 'Changed@1234' },
  });
  check('POST /auth/change-password → 200', changed.status === 200, `got ${changed.status} ${JSON.stringify(changed.json)}`);
  const staleAfterChange = await call('/auth/me', { cookie: (relogin.setCookie || '').split(';')[0] });
  check('session issued before password change is revoked → 401', staleAfterChange.status === 401, `got ${staleAfterChange.status}`);

  const wrongCurrent = await call('/auth/change-password', {
    method: 'POST', cookie: (await login(registered.email, 'Changed@1234')).cookie,
    body: { currentPassword: 'nope', newPassword: 'Another@1234', confirmPassword: 'Another@1234' },
  });
  check('change-password with wrong current → 400', wrongCurrent.status === 400, `got ${wrongCurrent.status}`);
}

section('Settings');
{
  const read = await call('/settings', { cookie: admin.cookie });
  check('ADMIN GET /settings → 200', read.status === 200, `got ${read.status}`);

  const pub = await call('/settings/public');
  check('GET /settings/public is unauthenticated → 200', pub.status === 200, `got ${pub.status}`);
  check('public settings omit operational fields', pub.json?.data?.sessionTimeoutMinutes === undefined);

  const updated = await call('/settings', { method: 'PATCH', cookie: admin.cookie, body: { appName: 'Gatekeeper', sessionTimeoutMinutes: 90 } });
  check('ADMIN PATCH /settings → 200', updated.status === 200, `got ${updated.status}`);
  check('settings change persisted', updated.json?.data?.settings?.sessionTimeoutMinutes === 90);
}

section('Security headers, injection, logout');
{
  const res = await fetch(`${BASE}/health`);
  check('X-Powered-By is suppressed', res.headers.get('x-powered-by') === null);
  check('helmet sets X-Content-Type-Options', res.headers.get('x-content-type-options') === 'nosniff');
  check('helmet sets X-Frame-Options', Boolean(res.headers.get('x-frame-options')));

  // MongoDB operator injection attempt on the login endpoint.
  const inject = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: { $ne: null }, password: { $ne: null } }),
  });
  check('operator injection on login is rejected', inject.status === 422 || inject.status === 401, `got ${inject.status}`);

  const crossOrigin = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
    body: JSON.stringify({ email: 'nobody@example.com', password: 'Nope@1234' }),
  });
  check('state-changing request from an untrusted origin → 403', crossOrigin.status === 403, `got ${crossOrigin.status}`);

  const notFound = await call('/does-not-exist', { cookie: admin.cookie });
  check('unknown route → 404', notFound.status === 404, `got ${notFound.status}`);

  const out = await call('/auth/logout', { method: 'POST', cookie: admin.cookie });
  check('POST /auth/logout → 200', out.status === 200, `got ${out.status}`);
  check('logout clears the auth cookie', (out.setCookie || '').startsWith(`${cookieName}=;`), out.setCookie);
}

console.log(`\n${'='.repeat(60)}`);
console.log(`  ${pass} passed, ${fail} failed${skipped > 0 ? `, ${skipped} skipped` : ''}`);
if (failures.length) {
  console.log(`\nFailures:`);
  failures.forEach((f) => console.log(`  - ${f}`));
}
console.log('='.repeat(60));
process.exit(fail > 0 ? 1 : 0);
