# Assignment 4 — Requirements and Evidence Checklist

This document maps the Full Stack Development Assignment 4 requirements shared for Gatekeeper
to the current implementation. If the instructor's original handout contains additional wording,
formatting rules or deliverables, that handout remains authoritative.

## Mandatory requirements

| Assignment requirement | Implementation | Evidence / verification |
|---|---|---|
| User registration with name, email, password and confirmation | Implemented in the React registration form and Express registration endpoint | `client/src/pages/auth/RegisterPage.tsx`, `server/src/validators/auth.validator.ts` |
| Reject duplicate email addresses | Server checks for an existing account and returns a conflict response | `server/src/services/auth.service.ts` |
| Hash passwords before storing them | Mongoose pre-save hook hashes passwords with bcryptjs (12 rounds) | `server/src/models/User.ts` |
| User login with credentials | Express login endpoint verifies the submitted password against the stored hash | `server/src/services/auth.service.ts` |
| JWT-based authenticated sessions | Signed JWT is stored in an httpOnly cookie; it is not returned to browser JavaScript | `server/src/utils/jwt.ts`, `server/src/middleware/authenticate.ts` |
| Express backend with MongoDB/Mongoose | API routes, controllers, services and Mongoose models use MongoDB persistence | `server/src/` |
| Environment-based configuration | Database URI, JWT settings, CORS origins and rate limits are configured through environment variables | `server/src/config/env.ts`, `server/.env.example` |
| Authentication and role middleware | Every protected API route authenticates the session and applies server-side role checks | `server/src/middleware/authenticate.ts`, `server/src/middleware/authorize.ts` |
| Administrator can list and view users | Admin user directory and user detail endpoint | `client/src/pages/admin/AdminUsersPage.tsx`, `server/src/routes/v1/user.routes.ts` |
| Administrator can create, update and delete users | Admin-only CRUD endpoints and UI actions | `server/src/services/user.service.ts`, `client/src/components/users/UserFormDialog.tsx` |
| Regular user can update their own profile | Authenticated profile endpoint updates only the signed-in user's record | `server/src/controllers/auth.controller.ts`, `server/src/services/auth.service.ts` |
| Permissions are enforced by the backend | API middleware rejects requests from unauthorised roles even if the UI is bypassed | `server/src/routes/v1/`, `scripts/verify-api.mjs` |
| Protected React routes | Role-specific route guards redirect signed-out users and block the wrong role | `client/src/routes/guards.tsx`, `client/src/routes/index.tsx` |
| Logout and invalid-token handling | Logout clears the cookie; missing, invalid, expired and revoked sessions are rejected | `server/src/middleware/authenticate.ts`, `server/src/controllers/auth.controller.ts` |
| Loading and error handling | Protected pages use loading skeletons, empty states, retry states and error feedback | `client/src/components/common/` |
| README and MongoDB setup instructions | Installation, environment variables, database options, bootstrap admin and API details are documented | `README.md` |
| Source code and screenshots | Source is in this repository. Real screenshots still need to be captured from a running instance and added to `docs/screenshots/`. | `docs/screenshots/README.md` |

## Additional implementation

The project also includes a read-only Viewer role, profile city/area field, activity history,
analytics, pagination, filtering, role/status management, settings, password-change and
password-reset flows, security headers, request validation, rate limiting and audit events.

Pakistani example locations used in the interface and verification fixtures include
Gulshan-e-Iqbal (Karachi), Johar Town (Lahore), DHA Phase 6 (Karachi), Clifton (Karachi)
and F-10 (Islamabad). These are examples only; the location field accepts free text and does
not claim to validate or geocode addresses.

## Verification

GitHub Actions runs:

1. Dependency installation.
2. API verification script syntax check.
3. Server and client TypeScript checks.
4. Production builds for both workspaces.
5. Frontend lint.
6. A disposable MongoDB-backed API run using fictional test accounts.
7. Authentication, registration, duplicate-email, password hashing/validation, cookie
   handling, role boundaries, user CRUD, profile updates, persistence, password flows,
   analytics, activity logging, settings, logout and security checks.

The verification seeder is opt-in, requires `VERIFY_SEED=true`, and refuses to run when
`NODE_ENV=production`. Its credentials are test-only and must never be reused for deployment.

## Known limitations — do not misrepresent these

- Password-reset email delivery is not configured. In development, the reset token is returned
  so the flow can be tested. In production, a mail provider integration is required before
  password-reset links can actually be delivered.
- No contact-form delivery service is configured; the interface does not pretend to send
  messages.
- The repository is not a deployed hosted service. A live deployment and production secrets
  are separate setup tasks.
- A full `npm audit` currently reports five moderate advisories in the frontend's
  development-only ESLint 8 dependency chain (`file-entry-cache` / `flat-cache` / `rimraf` /
  `glob`). CI audits runtime dependencies with `npm audit --omit=dev`; the development lint
  toolchain still needs a deliberate ESLint major-version migration. Do not apply
  `npm audit fix --force` blindly because it upgrades ESLint across a breaking major version.
- Actual screenshots of the running application are not included yet. Add genuine screenshots
  before treating the screenshot deliverable as complete.
- The assignment does not require an enterprise identity provider, SSO, MFA, SCIM or a
  commercial support operation; Gatekeeper does not claim to provide those services.

## Final submission status

The required application flows are implemented in source and are covered by automated checks.
The submission is **not fully packaged until genuine screenshots have been captured and reviewed**
and the instructor's original handout has been checked for any additional course-specific items.
