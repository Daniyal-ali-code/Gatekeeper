# Gatekeeper — Secure Identity & Access Management

**Live application:** [https://gatekeeper-mu-nine.vercel.app](https://gatekeeper-mu-nine.vercel.app) · [API health check](https://gatekeeper-mu-nine.vercel.app/health)

A **MERN + TypeScript** application for managing users, roles and audit
history. It ships a public marketing website, a complete authentication system, and three
separate role-based portals — all backed by a real Express API and a real MongoDB database.

The authenticated admin, user and viewer dashboards load their figures from MongoDB. The public
homepage contains a clearly labelled illustrative preview; it is not presented as live account data.

## Project creator and developer

**Created and developed by Daniyal Ali.**

Daniyal Ali is the creator and developer of the Gatekeeper implementation in this repository.
The project is built with the MERN stack and TypeScript, with authentication, role-based
authorization, user management, protected dashboards and automated verification.

- GitHub: <https://github.com/Daniyal-ali-code>
- Project repository: <https://github.com/Daniyal-ali-code/Gatekeeper>
- LinkedIn: <https://www.linkedin.com/in/daniyal-ali-code/>
---

## Table of contents

- [Overview](#overview)
- [Tech stack](#tech-stack)
- [Features](#features)
- [Folder structure](#folder-structure)
- [Requirements](#requirements)
- [Installation](#installation)
- [MongoDB setup](#mongodb-setup)
- [Environment variables](#environment-variables)
- [Creating the first administrator](#creating-the-first-administrator)
- [Development commands](#development-commands)
- [Production build](#production-build)
- [API overview](#api-overview)
- [Authentication](#authentication)
- [Role permissions](#role-permissions)
- [Security](#security)
- [Deployment](#deployment)
- [Verification](#verification)
- [Assignment compliance](docs/ASSIGNMENT-COMPLIANCE.md)
- [Screenshot evidence](docs/screenshots/README.md)

---

## Purpose

Gatekeeper demonstrates how an application can authenticate users and enforce **role-based access control (RBAC)**. It provides a reusable foundation for systems where people need different levels of access: administrators manage accounts and system settings, standard users manage their own profiles, and viewers have read-only access to permitted information. The backend verifies permissions on protected API requests; hiding a page or button in the frontend is never treated as a security boundary.

The project is an identity and access-management foundation, not a complete university, banking or business-management product. Its focus is secure sign-in, session handling, authorization, user administration and auditability.

## Live deployment

- **Application:** <https://gatekeeper-mu-nine.vercel.app>
- **API health:** <https://gatekeeper-mu-nine.vercel.app/health>
- **Hosting:** Vercel (frontend and Express API)
- **Database:** MongoDB Atlas

The deployed application uses the same-origin `/api/v1` API path. The health endpoint reports whether the API is running and connected to MongoDB. The production deployment uses environment variables configured in Vercel; do not commit production secrets or database credentials.

## Overview

```
                         PUBLIC WEBSITE  (/)
                                 |
                    +------------+------------+
                    |                         |
                  Login                   Register
                    |                         |
                    +------------+------------+
                                 |
                          Authentication
                                 |
                         Resolve user role
                                 |
        +------------------------+------------------------+
        |                        |                        |
      ADMIN                    USER                    VIEWER
        |                        |                        |
     /admin                   /user                   /viewer
        |                        |                        |
   Dashboard                Dashboard                Dashboard
   Users                    Profile                  Users
   Roles                    Settings                 Reports
   Analytics                Activity                 Analytics
   Activity                                          Activity
   Settings
   Profile
```

**Assignment evidence:** the implementation-to-requirements checklist is in
[docs/ASSIGNMENT-COMPLIANCE.md](docs/ASSIGNMENT-COMPLIANCE.md). Real application screenshots
must be captured from a running instance; see [docs/screenshots/README.md](docs/screenshots/README.md).

The most important architectural rule: **the server is the only place an authorisation
decision is made.** Frontend route guards exist purely so users are not shown screens they
cannot use. Calling a protected endpoint directly — bypassing the UI entirely — is rejected
by Express middleware with a `401` or `403`.

---

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose 8 (schemas, indexes, aggregation pipelines) |
| Backend | Node.js + Express 4 + TypeScript |
| Frontend | React 18 + TypeScript + Vite 6 |
| Styling | Tailwind CSS 3 + shadcn/ui-style components on Radix primitives |
| Routing | React Router 7 (with role guards and route-level code splitting) |
| Server state | TanStack Query 5 |
| Client state | Zustand (auth, theme, UI shell) |
| Forms | React Hook Form + Zod resolvers |
| Validation | Zod (shared shape on both client and server) |
| Auth | JWT in an httpOnly cookie; no browser-readable access token |
| Passwords | bcrypt (via `bcryptjs`, 12 rounds) |
| HTTP client | Axios with request/response interceptors |
| Charts | Recharts with a CVD-validated colour palette |
| Notifications | Sonner toasts |

> **Note on `bcryptjs`.** The project uses `bcryptjs`, the pure-JavaScript implementation of
> bcrypt. It produces and verifies standard `$2a$`/`$2b$` bcrypt hashes and is a drop-in
> replacement for the native `bcrypt` package, but needs no `node-gyp` toolchain — which
> makes installation reliable on Windows and in slim containers. To switch to native
> `bcrypt`, install it and change the import in `server/src/models/User.ts`; existing hashes
> remain valid.

---

## Features

### Public website (`/`)
Responsive marketing site with navbar, hero, feature grid, role breakdown, how-it-works,
statistics, CTA and footer. Pages: Home, Features, About, Contact.

### Authentication
Register · Login · Logout · Current-user endpoint · Persistent sessions · Protected routes ·
Profile management (including optional city/area) · Change password · Forgot-password · Reset-password · Form validation ·
Structured error handling.

### Role-based access control
Three roles — `ADMIN`, `USER`, `VIEWER` — enforced by middleware on **every** sensitive
endpoint, and mirrored (never substituted) by frontend guards.

### Admin portal (`/admin`)
Dashboard with live statistics and charts · full user management (search, role/status
filters, sortable columns, server-side pagination, create, edit, delete, activate/deactivate,
change role, all with confirmation dialogs) · user detail pages · permission matrix ·
analytics · system-wide audit log · application settings · profile.

### User portal (`/user`)
Personal dashboard with real activity metrics · profile management · preferences (including
theme) · personal activity history.

### Viewer portal (`/viewer`)
Read-only dashboard, user directory, reports (with CSV export), analytics and activity.
All mutation controls are hidden — and the server refuses them regardless.

### Cross-cutting
Light / dark / system theme with persistence · skeleton loading states · empty states ·
error states with retry · confirmation dialogs for destructive actions · toast notifications ·
responsive from 360px to 1920px · mobile drawer navigation · accessible focus management ·
data-table fallback view on every chart.

---

## Folder structure

```
Gatekeeper/
├── package.json                 # npm workspaces root + orchestration scripts
├── README.md
├── .gitignore
│
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── config/              # env validation, logger, database connection
│       ├── controllers/         # HTTP layer — thin, delegates to services
│       ├── middleware/          # authenticate, authorize, validate, errors, rate limit
│       ├── models/              # Mongoose schemas: User, ActivityLog, Setting
│       ├── routes/v1/           # versioned route definitions
│       ├── services/            # business logic + database access
│       ├── utils/               # ApiError, asyncHandler, jwt, pagination, responses
│       ├── validators/          # Zod request schemas
│       ├── types/               # shared types + Express augmentation
│       ├── scripts/             # operational CLI (create-admin)
│       ├── app.ts               # Express app assembly
│       └── server.ts            # bootstrap, graceful shutdown
│
└── client/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── .env.example
    └── src/
        ├── components/
        │   ├── ui/              # shadcn-style primitives (Radix based)
        │   ├── common/          # StatCard, states, skeletons, badges, pagination…
        │   ├── charts/          # Recharts wrappers + shared chart card/tooltip
        │   └── users/           # user table, filters, create/edit + role dialogs
        ├── layouts/             # Public, Auth, Dashboard (Admin/User/Viewer)
        ├── pages/               # public · auth · admin · user · viewer · shared · errors
        ├── routes/              # route table + guards
        ├── hooks/               # useAuth, useUsers, useAnalytics, useActivity…
        ├── services/            # centralised Axios client + typed API modules
        ├── store/               # Zustand stores: auth, theme, UI
        ├── lib/                 # utils, constants, formatters, chart theme
        ├── types/               # shared domain + API types
        ├── App.tsx
        └── main.tsx
```

---

## Requirements

- **Node.js** 20 or newer (CI runs on Node 22)
- **npm** 9 or newer
- **MongoDB** 6 or newer — a local `mongod`, a Docker container, or MongoDB Atlas

---

## Installation

```bash
# 1. Install all dependencies for both workspaces
npm install

# 2. Create the server environment file
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env

# 3. (Optional) create the client environment file — the defaults already work
cp client/.env.example client/.env

# 4. Create the first administrator (self-registration can never grant ADMIN)
npm run create-admin -- --name "Your Name" --email admin@example.com --password "YOUR_UNIQUE_STRONG_PASSWORD"

# 5. Start both the API and the web client
npm run dev
```

- Web client → <http://localhost:5173>
- API → <http://localhost:5000/api/v1>
- Health check → <http://localhost:5000/health>

---

## MongoDB setup

Pick whichever suits your machine.

**Local install**

```bash
# macOS
brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community

# Ubuntu/Debian
sudo apt install -y mongodb-org && sudo systemctl start mongod

# Windows — install MongoDB Community Server, which registers a MongoDB service
```

Then set:

```
MONGODB_URI=mongodb://127.0.0.1:27017/gatekeeper
```

**Docker**

```bash
docker run -d --name gatekeeper-mongo -p 27017:27017 -v gatekeeper-mongo-data:/data/db mongo:7
```

**MongoDB Atlas**

Create a free cluster, add your IP to the access list, and use the connection string:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/gatekeeper
```

> With Atlas, remember the database name goes **before** the query string:
> `...mongodb.net/gatekeeper?retryWrites=true&w=majority`. Without it, documents land
> in a database called `test`.

---

## Environment variables

### `server/.env`

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` \| `test` \| `production` |
| `PORT` | `5000` | API port |
| `API_PREFIX` | `/api/v1` | Versioned API mount point |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/gatekeeper` | Connection string |
| `JWT_SECRET` | — | **Required.** Min 32 chars in production |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime (`7d`, `12h`, `30m`…) |
| `JWT_COOKIE_NAME` | `gatekeeper_token` | Name of the httpOnly auth cookie |
| `RESET_TOKEN_EXPIRES_IN_MINUTES` | `30` | Password-reset link lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Comma-separated CORS allow-list |
| `RATE_LIMIT_WINDOW_MINUTES` | `15` | Rate-limit window |
| `RATE_LIMIT_MAX` | `300` | Requests per window, whole API |
| `AUTH_RATE_LIMIT_MAX` | `30` | Requests per window, credential endpoints |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | — | Optional. Only read by `npm run create-admin` |

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### `client/.env`

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | API base. Relative in dev (Vite proxies it) |
| `VITE_API_PROXY_TARGET` | `http://localhost:5000` | Where Vite proxies `/api` in dev |

Only `VITE_`-prefixed variables reach the browser bundle. **Never put secrets in
`client/.env`** — everything in it ships to the client.

`.env` is git-ignored; `.env.example` is committed. Never commit real secrets.

---

### Local profile information

Users can optionally add a city or neighbourhood to their profile. Example values include
`Gulshan-e-Iqbal, Karachi, Pakistan`, `Johar Town, Lahore, Pakistan` and
`F-10, Islamabad, Pakistan`. The field is free text; Gatekeeper does not geocode addresses
or restrict users to Pakistan.

---

## Creating the first administrator

Self-registration only ever grants the role configured under **Settings → default role**
(`USER` or `VIEWER`) — it can never produce an `ADMIN`. That is deliberate: privilege
escalation should never be self-service. So a brand-new database needs one admin bootstrapped
from the command line:

```bash
npm run create-admin -- --name "Your Name" --email admin@example.com --password "YOUR_UNIQUE_STRONG_PASSWORD"
```

To keep the password out of your shell history, put it in `server/.env` instead and run the
command with no arguments:

```
ADMIN_NAME=Your Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YOUR_UNIQUE_STRONG_PASSWORD
```

```bash
npm run create-admin
```

The password must satisfy the same policy as the API: at least 8 characters with an
uppercase letter, a lowercase letter and a number.

Running it again with an existing email **promotes that account to `ADMIN`, reactivates it
and resets its password** — which makes it a lockout-recovery tool as well.

Once you can sign in, create everyone else from **Admin → Users**, where you can assign
roles and statuses directly.

> The application database starts empty; no demo accounts are inserted automatically. The
> opt-in verification seeder creates fictional Pakistani test accounts only for CI/disposable
> development databases and refuses to run in production. Normal application records are created
> through registration or administrator actions.

---

## Development commands

Run from the repository root:

| Command | What it does |
|---|---|
| `npm install` | Install both workspaces |
| `npm run dev` | Start API + client together |
| `npm run dev:server` | API only, with hot reload (`tsx watch`) |
| `npm run dev:client` | Client only (Vite dev server) |
| `npm run build` | Type-check and build both for production |
| `npm start` | Run the compiled API from `server/dist` |
| `npm run create-admin` | Create (or promote) an administrator |
| `npm run typecheck` | Type-check both workspaces |
| `npm run lint` | Lint the client |

---

## Production build

```bash
npm run build
```

- `server/dist/` — compiled JavaScript, run with `npm start`
- `client/dist/` — static assets, serve from any CDN or static host

Before starting in production:

```bash
NODE_ENV=production
JWT_SECRET=<a 32+ character random string>
MONGODB_URI=<your production connection string>
CLIENT_URL=https://your-frontend-domain.com
```

The client is a single-page app, so the static host must rewrite unknown paths to
`index.html` (Netlify `_redirects`, Vercel rewrites, or an nginx `try_files` directive).

---

## API overview

All routes are prefixed with `/api/v1`. Successful responses use
`{ success: true, data, message?, pagination? }`; failures use
`{ success: false, message, code, errors? }`.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create an account |
| `POST` | `/auth/login` | Public | Sign in, sets the auth cookie |
| `POST` | `/auth/logout` | Authenticated | Sign out, clears the cookie |
| `GET` | `/auth/me` | Authenticated | Current user |
| `PATCH` | `/auth/profile` | Authenticated | Update own name/avatar |
| `POST` | `/auth/change-password` | Authenticated | Change own password |
| `POST` | `/auth/forgot-password` | Public | Issue a reset token |
| `POST` | `/auth/reset-password` | Public | Consume a reset token |

### Users

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/users` | Admin, Viewer |
| `GET` | `/users/:id` | Admin, Viewer, or the user themselves |
| `POST` | `/users` | **Admin only** |
| `PATCH` | `/users/:id` | **Admin only** |
| `DELETE` | `/users/:id` | **Admin only** |
| `PATCH` | `/users/:id/status` | **Admin only** |
| `PATCH` | `/users/:id/role` | **Admin only** |

`GET /users` supports `page`, `limit` (max 100), `search`, `role`, `status`, `sortBy`
(`name` · `email` · `role` · `status` · `createdAt` · `lastLogin`) and `sortOrder`.

### Activity, analytics, settings

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/activity` | Admin, Viewer |
| `GET` | `/activity/me` | Any authenticated user |
| `GET` | `/activity/user/:id` | Admin, Viewer, or the user themselves |
| `GET` | `/analytics/overview` | Admin, Viewer |
| `GET` | `/analytics/me` | Any authenticated user |
| `GET` | `/settings` | Admin, Viewer |
| `PATCH` | `/settings` | **Admin only** |
| `GET` | `/settings/public` | Public |
| `GET` | `/health` | Public |

---

## Authentication

1. On registration or sign-in the server sets the JWT in an **httpOnly, SameSite cookie**.
   The access token is not returned in the JSON response and is never copied into
   `localStorage` or exposed to browser JavaScript. The client sends the cookie with
   credentialed requests.
2. State-changing requests carrying a browser `Origin` header are restricted to the
   configured `CLIENT_URL` allow-list. This complements CORS by rejecting cross-origin
   form submissions as well as disallowed scripted requests.
3. `authenticate` middleware reads the cookie, verifies the JWT and **re-loads the user from
   the database on every request**. A deactivated, deleted or re-roled account therefore takes
   effect immediately rather than whenever the token happens to expire.
4. Passwords are hashed with bcrypt at 12 rounds by a Mongoose pre-save hook. The `password`
   field is `select: false`, so it is excluded from queries unless explicitly requested, and
   is stripped again in `toJSON`.
5. Changing or resetting a password stamps `passwordChangedAt`. Any token issued before that
   moment is rejected, which signs the user out everywhere.
6. Sessions survive a page reload because the app calls `GET /auth/me` on boot rather than
   trusting anything stored in the browser.

### Forgot / reset password

`POST /auth/forgot-password` generates a random token, stores only its SHA-256 hash with a
30-minute expiry, and always responds with the same message whether or not the email exists
— so the endpoint cannot be used to enumerate accounts.

No email provider is bundled. The integration point is marked in
`server/src/services/auth.service.ts`; drop in SES, SendGrid or Postmark there. Until then,
outside production the reset token is returned in the response so the flow can be walked end
to end, and the UI links straight to the reset screen.

---

## Role permissions

| Capability | Admin | User | Viewer |
|---|:---:|:---:|:---:|
| View dashboard | ✅ | ✅ | ✅ |
| View all users | ✅ | ❌ | ✅ |
| View own profile | ✅ | ✅ | ✅ |
| Create users | ✅ | ❌ | ❌ |
| Edit users | ✅ | ❌ | ❌ |
| Delete users | ✅ | ❌ | ❌ |
| Change roles | ✅ | ❌ | ❌ |
| Activate / deactivate | ✅ | ❌ | ❌ |
| View analytics | ✅ | ❌ | ✅ |
| View audit log | ✅ | ❌ | ✅ |
| View own activity | ✅ | ✅ | ✅ |
| Read settings | ✅ | ❌ | ✅ |
| Change settings | ✅ | ❌ | ❌ |

### Route protection

| Path | Requirement | Otherwise |
|---|---|---|
| `/`, `/about`, `/features`, `/contact` | None | — |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Signed out | Redirected to their portal |
| `/admin/*` | `ADMIN` | `/login` if signed out, `/forbidden` if wrong role |
| `/user/*` | `ADMIN` or `USER` | `/login` if signed out, `/forbidden` if wrong role |
| `/viewer/*` | `VIEWER` | `/login` if signed out, `/forbidden` if wrong role |

### Guard rails

Beyond role checks, the API refuses operations that would break the system:

- You cannot delete, demote or deactivate your own account.
- You cannot demote or deactivate the **last active administrator** — the portal can never be
  locked out.

---

## Security

- **Password hashing** — bcrypt, 12 rounds. Plain-text passwords are never stored or logged.
- **JWT** — signed and issuer-checked; a per-user session version revokes all existing sessions after password changes, resets or administrator-issued password replacements. Tokens issued before the session-version upgrade require users to sign in again once.
- **HTTP security headers** — Helmet, with `X-Powered-By` disabled.
- **CORS and CSRF origin checks** — credentialed requests use an explicit origin allow-list; state-changing browser requests from other origins are rejected.
- **Rate limiting** — a broad limit across the API plus a tighter one on credential endpoints.
- **Input validation** — Zod schemas parse and *replace* `body`, `query` and `params`, so
  controllers only ever see validated, coerced data.
- **NoSQL injection** — `express-mongo-sanitize` strips MongoDB operators from user input,
  and search terms are regex-escaped before use.
- **Authorisation** — role middleware on every sensitive route; the client is never trusted.
- **No user enumeration** — sign-in and forgot-password give identical answers for unknown
  and known accounts.
- **Error hygiene** — unexpected errors are logged in full server-side and returned to the
  client as a generic 500. Stack traces are development-only.
- **Secrets** — supplied entirely through environment variables. `.env` is git-ignored;
  `.env.example` documents every key.

---

## Deployment

### Current live deployment (Vercel)

The public instance is available at <https://gatekeeper-mu-nine.vercel.app>. The repository's `vercel.json` configures the client and server services, routes `/api/*` and `/health` to the Express backend, and rewrites frontend routes to the React application's `index.html` so paths such as `/login` and `/register` work on direct navigation. MongoDB Atlas is used for persistent data.

To deploy your own instance, import this repository into Vercel and configure the required server environment variables from `server/.env.example` in the Vercel project settings. Use your own MongoDB connection string and a unique production `JWT_SECRET`. Never copy production secrets into the repository or README.

### Alternative / separate-host deployment

### API (Render, Railway, Fly.io, a VM…)

1. Build: `npm install && npm run build --workspace server`
2. Start: `npm start --workspace server`
3. Set `NODE_ENV=production`, a strong `JWT_SECRET`, your `MONGODB_URI`, and `CLIENT_URL`
   pointing at the deployed frontend origin.
4. Behind a proxy or load balancer, keep `app.set('trust proxy', 1)` so client IPs in the
   audit log and the rate limiter are accurate.

### Client (Vercel, Netlify, Cloudflare Pages, S3 + CloudFront…)

1. Build: `npm install && npm run build --workspace client`
2. Publish directory: `client/dist`
3. Set `VITE_API_BASE_URL` to the deployed API, e.g. `https://api.example.com/api/v1`
4. Add an SPA rewrite of all unknown paths to `/index.html`.

### Cross-site cookies

When the API and client use different origins, the auth cookie needs `SameSite=None;
Secure` — which the server applies automatically when `NODE_ENV=production`. Both origins
must therefore be served over HTTPS and the API origin must be listed in `CLIENT_URL`.

For reliable browser sessions, deploy the frontend and API on the same site (for example,
`app.example.com` and `api.example.com`) or proxy the API through the frontend origin.
Unrelated domains can be treated as third-party cookie contexts and blocked by browser
privacy settings. Gatekeeper deliberately does not fall back to JavaScript-readable tokens
in `localStorage` to work around that restriction.

### Production checklist

- [ ] `JWT_SECRET` is a fresh 32+ character random value
- [ ] `MONGODB_URI` points at production, with authentication enabled
- [ ] `CLIENT_URL` lists only the real frontend origins
- [ ] The bootstrap admin uses a strong, unique password
- [ ] `ADMIN_PASSWORD` removed from `.env` once the admin exists
- [ ] Both origins served over HTTPS
- [ ] A real email provider wired into the password-reset hook

---

## Verification

The API ships with an end-to-end verification script that exercises the whole surface —
authentication, RBAC boundaries, CRUD, persistence, analytics, activity logging, pagination
and security headers — against a running server.

For a local run, provide one account per role. Bootstrap the admin with `npm run create-admin`,
create a member and a viewer from the admin portal, then pass their credentials in the environment
(there are deliberately no built-in defaults). GitHub Actions prepares disposable Pakistani
verification accounts automatically against its temporary MongoDB service:

```bash
npm run dev:server    # in one terminal

# in another
VERIFY_ADMIN_EMAIL=admin@example.com   VERIFY_ADMIN_PASSWORD='YOUR_ADMIN_PASSWORD' \
VERIFY_USER_EMAIL=member@example.com VERIFY_USER_PASSWORD='...' \
VERIFY_VIEWER_EMAIL=viewer@example.com VERIFY_VIEWER_PASSWORD='...' \
npm run verify
```

It creates and deletes throwaway accounts as it runs, so point it at a development database.

It asserts, among other things, that a `VIEWER` receives `403` on every mutating endpoint,
that a `USER` cannot read the directory or another user's record, that anonymous callers get
`401`, that deleted and deactivated accounts behave correctly, and that dashboard figures
reconcile against the underlying user counts.
