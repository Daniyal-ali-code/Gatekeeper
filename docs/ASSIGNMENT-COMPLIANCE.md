# Assignment 4 — Secure Authentication and Role-Based Access Control

This checklist maps the instructor-provided Assignment 4 brief to the current Gatekeeper
implementation. The brief is authoritative; this document is an evidence index, not a substitute
for demonstrating the application.

## 1. Functional requirements

| Requirement from the brief | Gatekeeper implementation | Evidence |
|---|---|---|
| Signup: full name, email, password and confirmation | React registration form with client validation; Express/Zod validates the request again | `client/src/pages/auth/RegisterPage.tsx`, `server/src/validators/auth.validator.ts` |
| Duplicate email rejection | Server checks the email and returns a conflict response | `server/src/services/auth.service.ts` |
| Password hashing with bcrypt | Mongoose pre-save hook hashes passwords with bcryptjs (bcrypt-compatible implementation), 12 rounds; plaintext passwords are not stored | `server/src/models/User.ts` |
| Signup REST API and success/error feedback | Versioned registration endpoint and structured client feedback | `server/src/routes/v1/auth.routes.ts`, `client/src/pages/auth/RegisterPage.tsx` |
| Users cannot assign themselves Admin | Public registration uses the configured default non-admin role; Admin creation is a separate CLI operation | `server/src/services/auth.service.ts`, `server/src/scripts/createAdmin.ts` |
| Login with email/password | Backend compares submitted password with stored bcrypt hash | `server/src/services/auth.service.ts` |
| JWT generation and secure protected requests | Backend signs JWTs and sets an httpOnly cookie; Axios sends credentialed requests. The JWT is not exposed to browser JavaScript/localStorage | `server/src/utils/jwt.ts`, `server/src/controllers/auth.controller.ts`, `client/src/services/api.ts` |
| Role-based post-login routing | Authenticated users are routed to their role home; Admin and User have separate dashboards | `client/src/lib/constants.ts`, `client/src/routes/index.tsx` |
| Express REST API and MongoDB/Mongoose | Versioned Express routes, controllers, services and Mongoose models persist data in MongoDB | `server/src/routes/v1/`, `server/src/models/` |
| Environment-based MongoDB and JWT configuration | Database URI and JWT secret are read from validated environment configuration | `server/src/config/env.ts`, `server/.env.example` |
| Authentication and role middleware | Protected routes authenticate the cookie JWT and apply backend role/ownership checks | `server/src/middleware/authenticate.ts`, `server/src/middleware/authorize.ts` |
| Admin: list and view users | Admin user directory, paginated API and user detail page | `client/src/pages/admin/AdminUsersPage.tsx`, `server/src/routes/v1/user.routes.ts` |
| Admin: update and delete users | Admin-only update and delete endpoints with UI confirmation for destructive actions | `server/src/services/user.service.ts`, `client/src/pages/admin/` |
| Normal User: view and update own profile | Authenticated profile endpoint derives the target user from the session, not a client-supplied user ID | `server/src/services/auth.service.ts`, `client/src/pages/shared/ProfilePage.tsx` |
| Frontend protected routes | React Router guards protect Admin, User and Viewer portals; Admin is also permitted to open the User portal | `client/src/routes/guards.tsx`, `client/src/routes/index.tsx` |
| Backend permission enforcement | API middleware independently denies unauthorised roles; hiding a frontend page is not relied on for security | `server/src/routes/v1/`, `scripts/verify-api.mjs` |
| Logout and invalid/expired JWT handling | Logout clears the cookie; missing, invalid, expired and revoked tokens are rejected | `server/src/middleware/authenticate.ts`, `server/src/controllers/auth.controller.ts` |
| Axios/Fetch integration, MongoDB data, loading and messages | Axios API client, query hooks, loading/error/empty states and toast feedback | `client/src/services/`, `client/src/components/common/` |
| README and run instructions | Setup, MongoDB, environment, admin bootstrap, development and verification commands documented | `README.md` |

## 2. Required role matrix

| Permission | Admin | Normal User |
|---|---:|---:|
| Login | Yes | Yes |
| Access own dashboard | Yes | Yes |
| View all users | Yes | No |
| Delete users | Yes | No |
| Update own profile | Yes | Yes |
| Access Admin dashboard | Yes | No |
| Access User dashboard | Yes | Yes |

The application additionally provides a read-only Viewer role. This is an optional extension;
it does not replace either required role. The Viewer can read the user directory but cannot
perform administrative mutations. Admin is explicitly allowed through the User dashboard route,
as stated in the assignment's role matrix.

## 3. API route mapping

The API uses the `/api/v1` version prefix, so its route paths differ from the brief's illustrative
unversioned examples while providing the same functionality.

| Function | Gatekeeper endpoint | Access |
|---|---|---|
| Register | `POST /api/v1/auth/register` | Public |
| Login | `POST /api/v1/auth/login` | Public |
| Current profile | `GET /api/v1/auth/me` | Authenticated |
| Update own profile | `PATCH /api/v1/auth/profile` | Authenticated |
| List users | `GET /api/v1/users` | Admin (Viewer read-only extension) |
| View user | `GET /api/v1/users/:id` | Admin; User may read own record |
| Update user | `PATCH /api/v1/users/:id` | Admin |
| Delete user | `DELETE /api/v1/users/:id` | Admin |
| Logout | `POST /api/v1/auth/logout` | Authenticated |

## 4. Automated verification evidence

The latest GitHub Actions run on `main` completed successfully:
https://github.com/Daniyal-ali-code/Gatekeeper/actions/runs/47572208729

That run passed dependency installation, production dependency audit, API-script syntax check,
server/client TypeScript checks, both production builds, frontend lint, MongoDB-backed test
account seeding, API startup/health check, and the authentication/RBAC/CRUD/security API suite.

The verification script exercises registration, default USER role, duplicate email, weak-password
validation, password hashing/validation, cookie-only token handling, Admin/User/Viewer permission
boundaries, own-record access, Admin user CRUD, profile changes, session revocation, logout and
additional API security behaviour. CI uses a disposable MongoDB service and fictional accounts.

## 5. Submission deliverables and remaining manual evidence

| Submission item | Status |
|---|---|
| Complete React frontend source | In repository |
| Complete Node.js/Express backend source | In repository |
| MongoDB implementation and User model | In repository; MongoDB-backed CI verification passed |
| README setup/run instructions | In repository |
| Signup and login screenshots | **Still need genuine screenshots** |
| Admin and Normal User dashboard screenshots | **Still need genuine screenshots** |
| Role-restriction screenshots | **Still need genuine screenshots** |

Screenshots must be captured from the actual running application. Do not use mockups or fabricated
browser screenshots. See [the screenshot capture guide](screenshots/README.md). Never include
passwords, cookies, JWTs, database URIs or environment files in screenshots.

## 6. Known limitations and notes

- Password-reset email delivery is not configured. Development supports testing the reset flow;
  production email delivery requires a mail provider. Password reset email delivery is not a
  mandatory requirement in this assignment.
- The contact form has no delivery provider; it does not claim to send messages. This is outside
  the assignment requirements.
- The project is not deployed as a hosted service; deployment is not required by the brief.
- A full development-dependency audit has previously reported moderate advisories in the ESLint 8
  toolchain. The current CI production-dependency audit passes. Do not run `npm audit fix --force`
  without reviewing the breaking ESLint major-version changes.
- Profile city/area is an optional free-text extension. It is not geocoded or validated against
  Pakistani administrative boundaries.
- The brief header says **Total Marks: 3**, while its marking table allocates **2 marks to each of
  five criteria (10 marks total)**. Confirm the intended grading total with the instructor if
  this affects the submission.

## 7. Submission status

The core application requirements are implemented and the latest automated MongoDB-backed CI
verification passed. The repository is **not yet fully submission-packaged** until the required
real screenshots have been captured, checked for sensitive information and committed to
`docs/screenshots/`.
