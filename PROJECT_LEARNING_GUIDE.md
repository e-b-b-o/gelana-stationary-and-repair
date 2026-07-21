# Gelana Stationery & Repair — The Complete Learning Guide

> **This is not project documentation.** This is a course. It teaches you to read, understand, debug, modify, and extend this exact repository — from "I can run it" to "I could rebuild it from scratch and explain every decision to another engineer."
>
> Work through it in order. Every chapter tells you which files to open, in what order, what to notice, and ends with exercises that verify your understanding by making you break and fix things.

---

## Table of Contents

- [How to Use This Guide](#how-to-use-this-guide)
- [Part 0 — The 10,000-Foot View](#part-0--the-10000-foot-view)
- **Week 1 — Backend Foundations**
  - [Chapter 1: The Boot Sequence (`server.js`)](#chapter-1-the-boot-sequence-serverjs)
  - [Chapter 2: Environment & Configuration](#chapter-2-environment--configuration)
  - [Chapter 3: The Database Connection Pool](#chapter-3-the-database-connection-pool)
  - [Chapter 4: The Express App & Middleware Order (`app.js`)](#chapter-4-the-express-app--middleware-order-appjs)
- **Week 2 — The Request Pipeline**
  - [Chapter 5: The Layered Architecture (Routes → Controllers → Services)](#chapter-5-the-layered-architecture)
  - [Chapter 6: Error Handling (`AppError`, `catchAsync`, `errorMiddleware`)](#chapter-6-error-handling)
  - [Chapter 7: Validation with Zod](#chapter-7-validation-with-zod)
  - [Chapter 8: Authentication — JWT, Cookies, bcrypt](#chapter-8-authentication--jwt-cookies-bcrypt)
  - [Chapter 9: Authorization — `protect` and `restrictTo`](#chapter-9-authorization--protect-and-restrictto)
- **Week 3 — The Database**
  - [Chapter 10: The Schema, Table by Table](#chapter-10-the-schema-table-by-table)
  - [Chapter 11: Indexes, Constraints, and Triggers](#chapter-11-indexes-constraints-and-triggers)
  - [Chapter 12: Migrations](#chapter-12-migrations)
  - [Chapter 13: How Rows Become JSON](#chapter-13-how-rows-become-json)
- **Week 4 — Backend Features**
  - [Chapter 14: Products — Search, Filter, Sort, Paginate](#chapter-14-products--search-filter-sort-paginate)
  - [Chapter 15: Cart & Wishlist](#chapter-15-cart--wishlist)
  - [Chapter 16: Checkout — The Most Important Transaction in the App](#chapter-16-checkout--the-most-important-transaction-in-the-app)
  - [Chapter 17: Bookings](#chapter-17-bookings)
  - [Chapter 18: Reviews](#chapter-18-reviews)
  - [Chapter 19: The Admin API](#chapter-19-the-admin-api)
  - [Chapter 20: Image Upload — Multer + Cloudinary](#chapter-20-image-upload--multer--cloudinary)
- **Week 5 — Frontend Foundations**
  - [Chapter 21: How React Renders This App](#chapter-21-how-react-renders-this-app)
  - [Chapter 22: Routing & Layouts](#chapter-22-routing--layouts)
  - [Chapter 23: The Provider Tree (`AppProviders`)](#chapter-23-the-provider-tree-appproviders)
  - [Chapter 24: The API Layer (`axios.js`)](#chapter-24-the-api-layer-axiosjs)
- **Week 6 — Frontend State & Features**
  - [Chapter 25: Auth State — Context + Reducer, Line by Line](#chapter-25-auth-state--context--reducer-line-by-line)
  - [Chapter 26: Cart State — Server-Synced Context](#chapter-26-cart-state--server-synced-context)
  - [Chapter 27: Products UI — URL as State](#chapter-27-products-ui--url-as-state)
  - [Chapter 28: The Checkout Wizard](#chapter-28-the-checkout-wizard)
  - [Chapter 29: Orders, Wishlist, Addresses, Booking UI](#chapter-29-orders-wishlist-addresses-booking-ui)
- **Week 7 — Cross-Cutting Systems**
  - [Chapter 30: The Admin Dashboard](#chapter-30-the-admin-dashboard)
  - [Chapter 31: The Multilingual System, End to End](#chapter-31-the-multilingual-system-end-to-end)
  - [Chapter 32: Images & Performance](#chapter-32-images--performance)
- **Week 8 — Mastery**
  - [Chapter 33: Third-Party Packages, Taught in Context](#chapter-33-third-party-packages-taught-in-context)
  - [Chapter 34: Request Flow Diagrams](#chapter-34-request-flow-diagrams)
  - [Chapter 35: The Debugging Playbook](#chapter-35-the-debugging-playbook)
  - [Chapter 36: Deployment & Production Configuration](#chapter-36-deployment--production-configuration)
  - [Chapter 37: Capstone Exercises](#chapter-37-capstone-exercises)
- [Appendix A: Local Setup](#appendix-a-local-setup)
- [Appendix B: Reading-Order Checklist](#appendix-b-reading-order-checklist)
- [Appendix C: Known Quirks & Dead Code](#appendix-c-known-quirks--dead-code)

---

## How to Use This Guide

**Prerequisites.** You should know JavaScript (functions, promises, `async/await`, array methods, destructuring, modules) and basic HTML/CSS. Everything else — Express, React internals, PostgreSQL, JWT — is taught here in the context of this repo.

**The method.** Every chapter follows the same loop:

1. **Concept** — why this piece exists and what problem it solves.
2. **Read** — exact files, in exact order, with the lines to notice.
3. **Trace** — follow one real request or render through the code.
4. **Break it** — exercises that remove or change something so you *see* what each piece was doing.

**Rules for the exercises:**

- Do them on a branch: `git checkout -b learning`. Throw the branch away afterwards.
- Never skip the "break it" exercises. Watching something fail teaches you what it was silently doing. That is the entire point.
- Keep two terminals open (`backend: npm run dev`, `frontend: npm run dev`) and the browser DevTools Network tab visible at all times.

**Time budget.** Each "week" is 6–10 focused hours. Faster is fine; skipping is not.

---

## Part 0 — The 10,000-Foot View

### What this application is

Gelana is a full-stack e-commerce + repair-booking platform:

- Customers browse **products**, manage a **cart** and **wishlist**, **check out** to create orders, **book** device repairs, and **review** purchased products — in three languages (English, Amharic, Afaan Oromo).
- Admins manage products, categories, orders, bookings, and users through a **dashboard**.

### The three programs

You are actually running **three separate programs** that talk over the network:

```
┌────────────────────┐   HTTP (JSON + cookie)  ┌────────────────────┐   SQL (TCP)   ┌──────────────┐
│  React SPA          │ ──────────────────────► │  Express API        │ ────────────► │  PostgreSQL   │
│  (Vite, port 5173)  │ ◄────────────────────── │  (Node, port 5000)  │ ◄──────────── │  (port 5432)  │
└────────────────────┘                          └────────────────────┘               └──────────────┘
         │                                                │
         │  image URLs                                    │  uploads (HTTPS)
         ▼                                                ▼
   ┌──────────────────────────── Cloudinary CDN ────────────────────────────┐
   └────────────────────────────────────────────────────────────────────────┘
```

- The **React app** never touches the database. It only speaks HTTP to the API.
- The **API** never renders HTML. It only returns JSON (and sets one cookie).
- **PostgreSQL** is the single source of truth. Everything in React state is a *cache* of what the database says.
- **Cloudinary** stores images so the API server doesn't have to (see Chapter 20 for why that matters in production).

If you remember one thing from this section: **every feature in this app is the same story told twice** — once in React (collect input, show state) and once in Express (validate, authorize, query, respond). Once you've traced two features end to end, the rest are variations.

### The repository map

```
gelana-stationary-and-repair/
├── backend/
│   ├── server.js                 ← process entry point (Chapter 1)
│   ├── db/
│   │   ├── connection.js         ← pg Pool (Chapter 3)
│   │   ├── schema.sql            ← full schema for fresh databases (Chapter 10)
│   │   ├── seed.sql              ← demo data (admin@gelana.com / password123)
│   │   └── migrations/           ← incremental schema changes (Chapter 12)
│   ├── scripts/migrateImages.js  ← one-off: batch-upload local images to Cloudinary
│   └── src/
│       ├── app.js                ← Express app + middleware order (Chapter 4)
│       ├── config/               ← env validation, cloudinary SDK setup
│       ├── db/migrate.js         ← migration runner (Chapter 12)
│       ├── routes/               ← URL → controller wiring (Chapter 5)
│       ├── controllers/          ← HTTP in/out, no business logic (Chapter 5)
│       ├── services/             ← business logic + all SQL (Chapter 5)
│       ├── middleware/           ← auth, validation, errors, upload
│       ├── validation/           ← Zod schemas (Chapter 7)
│       └── utils/                ← AppError, catchAsync, jwt helpers
├── frontend/
│   ├── index.html                ← the only HTML page (it's an SPA)
│   ├── vite.config.js            ← build tool config, "@" alias
│   ├── vercel.json               ← SPA rewrite rule for deployment
│   └── src/
│       ├── main.jsx              ← React entry point (Chapter 21)
│       ├── app/                  ← router.jsx, AppProviders.jsx
│       ├── ui/                   ← layouts, navbar, footer, spinners…
│       ├── components/ui/        ← shadcn/ui primitives (button, dialog…)
│       ├── features/             ← one folder per domain (auth, cart, admin…)
│       ├── i18n/                 ← custom translation system (Chapter 31)
│       ├── lib/axios.js          ← the single API client (Chapter 24)
│       └── utils/                ← getImageUrl, formatCurrency, Validator
└── PROJECT_LEARNING_GUIDE.md     ← you are here
```

The key organizational idea on both sides is **feature folders**: `frontend/src/features/cart/` contains the cart page, its context, its reducer, and its API service — everything cart-related lives together instead of being scattered across `components/`, `hooks/`, `api/`. On the backend, the same domain appears as a *triplet*: `routes/cartRoutes.js` + `controllers/cartController.js` + `services/cartService.js`. Learn one triplet and you know them all.

### Exercise 0

1. Run the project (Appendix A). Log in as `admin@gelana.com` / `password123`.
2. Open DevTools → Network. Click through Products, Cart, Admin. For each page write down (on paper) which API endpoints fire. You'll recognize every one of them by Week 4.

---

# Week 1 — Backend Foundations

Why start with the backend? Because the frontend is a *client* of it. If you understand what the API expects and returns, every `fetch`-ing component in React becomes obvious. The reverse is not true.

## Chapter 1: The Boot Sequence (`server.js`)

**Open:** `backend/server.js` (21 lines — read all of them)

```js
import "dotenv/config";
import "./src/config/env.js";
import app from "./src/app.js";
import { runMigrations } from "./src/db/migrate.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await runMigrations();
    app.listen(PORT, () => { ... });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
```

Line by line — and *the order matters more than the lines*:

1. **`import "dotenv/config"`** — this is a *side-effect import*: it exports nothing you use; importing it *does* something. It reads `backend/.env` and copies every `KEY=value` line into `process.env`. It must be the **first** import, because every later module reads `process.env` at import time. Move it to line 3 and `env.js` would validate an empty environment and kill the process.
2. **`import "./src/config/env.js"`** — another side-effect import. It checks that every required variable exists and calls `process.exit(1)` if not (Chapter 2). This is the *fail-fast* principle: a server missing `JWT_SECRET` should refuse to boot, not boot and throw 500s on every login.
3. **`import app from "./src/app.js"`** — this is where the whole Express app (all routes, all middleware) gets built. Note: building the app does **not** start listening. `app` is just a configured object at this point.
4. **`await runMigrations()`** — before accepting a single request, apply any pending SQL migrations (Chapter 12). This is why deploys are hands-off: push code containing a new migration file, and the schema updates itself on boot.
5. **`app.listen(PORT)`** — only now does the OS open port 5000 and start delivering HTTP requests to Express.
6. **`process.exit(1)` on failure** — a non-zero exit code tells the host platform (Render, Railway, Docker) "this boot failed," so it can alert or retry instead of pretending everything is fine.

**What would happen without this file?** Nothing — literally. `npm run dev` runs `nodemon server.js`. This file is the answer to "where does the program begin?"

**Who calls it / whom it calls:** invoked by `npm start`/`npm run dev` (see `backend/package.json` scripts). It calls `env.js`, `migrate.js`, and `app.js` — the three chapters that follow.

### Exercises

1. Rename `backend/.env` to `.env.bak` and run `npm run dev`. Read the exact error output — this is `env.js` doing its job. Restore the file.
2. Swap lines 1 and 2 (`dotenv` after `env.js`). Observe the same failure *even with a valid `.env`*. Now you understand import order. Swap back.
3. Add a temporary `console.log("app built")` at the bottom of `app.js` and `console.log("listening")` inside the `listen` callback. Confirm which prints first and explain why to yourself.

---

## Chapter 2: Environment & Configuration

**Open:** `backend/src/config/env.js`, then `backend/.env.example`

### Why this exists

Configuration that differs between machines (your laptop vs. production) must live **outside the code**: database passwords, secret keys, URLs. This is the [12-factor config](https://12factor.net/config) principle. The `.env` file holds your local values; `.env.example` is the committed, secret-free template documenting every variable. **`.env` itself is gitignored** — committing it would publish your secrets to anyone with repo access.

### How `env.js` works

```js
const CORE_REQUIRED = ["JWT_SECRET", "JWT_EXPIRES_IN", "CLOUDINARY_CLOUD_NAME", ...];
const DB_REQUIRED   = ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"];
```

Notice the *either/or* logic for the database: if `DATABASE_URL` is set (one connection string, the format cloud providers give you), the individual `DB_*` variables aren't required. This makes the same code run locally (individual vars) and on Neon/Render (one URL) without edits.

Also notice the **graduated strictness** for `FRONTEND_URL`: missing in development → warning + localhost default; missing in production → fatal exit. Why? In dev a wrong CORS origin costs you 30 seconds; in production it silently breaks every browser request. Fail loudly where mistakes are expensive.

### Every variable, and which file consumes it

| Variable | Consumed by | Effect |
|---|---|---|
| `PORT` | `server.js` | which port Express listens on |
| `NODE_ENV` | `app.js`, `errorMiddleware.js`, `userController.js` | log format, error detail exposure, cookie `secure` flag |
| `DATABASE_URL` / `DB_*` | `db/connection.js` | where the pg Pool connects |
| `DB_SSL` | `db/connection.js` | `false` \| `true` \| `no-verify` (see Chapter 3) |
| `JWT_SECRET` | `utils/jwt.js` | signs and verifies every token — *the* secret of the app |
| `JWT_EXPIRES_IN` | `utils/jwt.js` | token lifetime (`7d`) |
| `JWT_EXPIRES_IN_MS` | `userController.js` | cookie lifetime — should match the line above |
| `FRONTEND_URL` | `app.js` | the one origin CORS allows with credentials |
| `COOKIE_SAME_SITE` | `userController.js` | `lax` (same-domain) vs `none` (cross-domain deploys) |
| `CLOUDINARY_*` | `config/cloudinary.js` | image upload credentials |

On the frontend there is exactly **one** variable: `VITE_API_URL` (consumed in `lib/axios.js` and `getImageUrl.js`). Vite only exposes variables prefixed `VITE_` to browser code — deliberate, so you can't accidentally leak a server secret into the bundle. Also note frontend env vars are baked in **at build time**, not read at runtime: change `VITE_API_URL` and you must rebuild.

### Common mistakes

- Editing `.env` and wondering why nothing changed — nodemon doesn't watch `.env`; restart the backend manually.
- Setting `COOKIE_SAME_SITE=none` without `NODE_ENV=production`: browsers reject `SameSite=None` cookies that aren't also `Secure`, and `secure: true` is only set in production. Login will "succeed" but no cookie will stick. Remember this — it's the classic cross-domain deployment bug (Chapter 36).
- Adding a new required env var in code but not in `.env.example` — the next developer's boot fails with no documentation. Always update both.

### Exercises

1. Add a fake variable `PAYMENT_API_KEY` to `CORE_REQUIRED` in `env.js`. Boot. Read the error. Now add it to `.env` and confirm boot succeeds. Revert both.
2. Find where `JWT_EXPIRES_IN` and `JWT_EXPIRES_IN_MS` are each used (grep for them). Explain in one sentence why the project needs both formats (hint: one goes to `jsonwebtoken`, the other to `res.cookie`'s `maxAge` in milliseconds).

---

## Chapter 3: The Database Connection Pool

**Open:** `backend/db/connection.js`

### The problem being solved

Opening a PostgreSQL connection costs a TCP handshake + authentication — tens of milliseconds. Doing that for *every request* would dominate your response times, and Postgres caps concurrent connections (default ~100). A **pool** keeps a set of connections open and lends them out:

```js
import pg from "pg";
const { Pool } = pg;
export const pool = new Pool(poolConfig);
```

Every service file does `pool.query(...)`. Under the hood that borrows an idle connection, runs the query, and returns it to the pool. You never manage connections yourself — **except** for transactions (`pool.connect()` → you hold one specific client across `BEGIN…COMMIT` — Chapter 16 explains why).

### The config shape

```js
const poolConfig = process.env.DATABASE_URL
  ? { connectionString: ..., ssl: getSslConfig() }
  : { user, host, database, password, port, ssl: getSslConfig() };
```

Same either/or as `env.js`. And `getSslConfig()` maps `DB_SSL` to three modes:

- `false`/unset → no SSL (local Postgres doesn't speak SSL by default)
- `"true"` → SSL with certificate verification (the secure production setting)
- `"no-verify"` → SSL but skip cert verification (`{ rejectUnauthorized: false }`) — needed by some managed providers whose cert chains node doesn't recognize. It's a pragmatic compromise: encrypted, but not immune to man-in-the-middle. Prefer `true` when the provider supports it.

**Which files import this?** Every file in `src/services/`, plus `src/db/migrate.js`. Controllers and routes never touch it — that separation is the point of Chapter 5.

**If it didn't exist:** every service would construct its own connection (or worse, its own pool), you'd exhaust Postgres connection slots under load, and there'd be no single place to configure SSL.

### Exercises

1. Stop PostgreSQL (`sudo systemctl stop postgresql`), then load the products page. Observe: the backend *booted fine* earlier but now every request fails — the Pool is lazy; it connects on first query, not at construction. Where does the error surface? (Answer: `errorMiddleware`, as a 500.) Start Postgres again.
2. In `psql`, run `SELECT count(*) FROM pg_stat_activity WHERE datname = 'gelana_db';` while clicking around the app. Watch the pool grow and idle.

---

## Chapter 4: The Express App & Middleware Order (`app.js`)

**Open:** `backend/src/app.js` — this is the most information-dense file in the backend. We go top to bottom, because **top to bottom is exactly the order every request travels**.

### The mental model

Express is, at its core, one idea: an ordered list of functions `(req, res, next)`. A request enters at the top; each function either handles it (`res.json(...)`), passes it on (`next()`), or passes an error (`next(err)` → skips ahead to the error handler). Everything else is convention.

```
Request  →  helmet  →  morgan  →  cors  →  [rate limit if /api/auth/login|register]
         →  static /uploads  →  express.json  →  cookieParser
         →  the matching router  →  (route middlewares)  →  controller
         →  errorMiddleware (only if something called next(err))
```

### Line by line

**`helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } })`** — sets ~10 security response headers (`X-Frame-Options: SAMEORIGIN` against clickjacking, `X-Content-Type-Options: nosniff` against MIME sniffing, hides `X-Powered-By: Express` so attackers can't fingerprint the stack, …). The one override: helmet's default `Cross-Origin-Resource-Policy: same-origin` would tell browsers to *block* the frontend (a different origin, port 5173) from loading images served from `/uploads`. Relaxing it to `cross-origin` keeps legacy local images loadable. First in the chain because security headers should apply to *every* response, including errors.

**`morgan(prod ? "combined" : "dev")`** — request logging. In dev you get colorized one-liners (`GET /api/products 200 12.3 ms`); in production the Apache "combined" format that log aggregators parse. Sits early so even requests that later fail get logged. When debugging "is my request even reaching the server?" — morgan's output is your first checkpoint.

**`cors({ origin: FRONTEND_URL, credentials: true })`** — the browser's Same-Origin Policy blocks JS on `localhost:5173` from reading responses from `localhost:5000` *unless* the server opts in via CORS headers. Two critical details:

- `credentials: true` → sends `Access-Control-Allow-Credentials: true`. Without it, the browser will refuse to attach or store cookies on cross-origin requests — **login would silently break**. This pairs with `withCredentials: true` in `lib/axios.js`; the handshake needs *both* sides.
- When credentials are involved, the spec forbids `Access-Control-Allow-Origin: *`. That's why the origin is one exact URL, and why `.replace(/\/$/, "")` strips a trailing slash — `https://app.com/` ≠ `https://app.com` in origin matching, and this one-character mismatch is a legendary deployment bug.

**`rateLimit` on `/api/auth/login` and `/api/auth/register` only** — 20 attempts per 15 minutes per IP. This is brute-force protection: without it, a script could try thousands of passwords per minute. It's *not* applied globally because normal browsing legitimately fires many requests. `standardHeaders: true` returns `RateLimit-*` headers so clients can see their remaining budget.

**`express.static("uploads")`** — serves files in `backend/uploads/` at `/uploads/*`. Legacy from before Cloudinary; kept so old local image paths still resolve (see `getImageUrl.js`'s `/uploads` branch).

**`express.json()`** — reads the request body stream, parses JSON, assigns `req.body`. Everything before this line sees `req.body === undefined`. If a client sends malformed JSON, this middleware itself throws → 400 via the error handler.

**`cookieParser()`** — parses the `Cookie` request header into `req.cookies`. The auth middleware reads `req.cookies.jwt` (Chapter 8); without this line, that's `undefined` and *every* user appears logged out.

**The route mounts** — each `app.use("/api/products", productRoutes)` says "requests starting with this prefix: enter this router." Two mounts deserve special attention:

```js
app.use("/api/products/:productId/images", productImageRoutes);
app.use("/api/products/:productId/reviews", reviewRoutes);
```

These are **nested resources**: the URL itself scopes images/reviews to one product. For the child router to *see* `:productId`, it must be created with `express.Router({ mergeParams: true })` — open `routes/productImageRoutes.js` and find that exact line. Forgetting `mergeParams` is a classic bug: `req.params.productId` becomes `undefined` and inserts fail mysteriously.

**`app.use(errorMiddleware)`** — dead last, after all routes. Express recognizes it as an error handler by its **4-argument signature** `(err, req, res, next)`. Any `next(err)` from anywhere above skips every remaining normal middleware and lands here. Chapter 6 dissects it.

### What's *not* here

No route logic, no SQL, no auth checks. `app.js` only *assembles*. That's why you can read it in two minutes and know the entire API surface — a property worth preserving when you add features.

### Exercises

1. Move `app.use(cookieParser())` to *after* the route mounts. Log in, then load `/api/auth/me`. You're suddenly "not logged in" — because `protect` ran before cookies were parsed. Revert. (This is the single most instructive break in the backend: middleware order **is** behavior.)
2. Comment out the `cors(...)` block. Reload the frontend and read the exact browser console error. Note that the request *succeeds* in the network tab from the server's perspective — CORS is enforced by the **browser**, not the server. Revert.
3. Set the rate limiter's `max` to 3 and fail login 4 times. Observe the 429 JSON body and the `RateLimit-*` response headers. Revert.
4. Add a scratch middleware at the very top: `app.use((req, res, next) => { console.log("→", req.method, req.url); next(); });`. Compare its output with morgan's (yours prints on arrival; morgan prints on response — it measures duration by hooking the response's finish event). Remove it.

---

# Week 2 — The Request Pipeline

## Chapter 5: The Layered Architecture

**Open, side by side:** `routes/userRoutes.js` → `controllers/userController.js` → `services/userService.js`

### Why layers?

Every endpoint in this backend is built from the same three layers, each answering one question:

| Layer | Question it answers | Allowed to know about | Forbidden from |
|---|---|---|---|
| **Route** | *Which* URL + method + middleware chain? | Express routing, middleware | business logic, SQL, `req.body` details |
| **Controller** | *How* do HTTP and business logic translate? (read params → call service → set status → shape JSON) | `req`/`res`, services | SQL |
| **Service** | *What* does the business rule actually do? | the database, `AppError` | `req`/`res` — services are HTTP-agnostic |

Why bother? Three concrete payoffs:

1. **Testability** — you can call `userService.createUser({...})` from a test without faking an HTTP request.
2. **Reuse** — `orderService.userCheckout` doesn't care whether it's called from a route today or a CLI script tomorrow.
3. **Findability** — a bug in a SQL query? It's in `services/`. Wrong status code? `controllers/`. 404 on a URL that should exist? `routes/`. You always know which file to open.

**If the layers didn't exist** — imagine `router.post("/register", async (req, res) => { /* validation + bcrypt + SQL + cookie all inline */ })`. It works… until you have 40 endpoints, each a 100-line closure, with SQL duplicated between user-facing and admin variants. The layers are what keep this codebase navigable at its current size (11 route files).

### Trace one request fully: `POST /api/auth/register`

This is your template for reading *every* endpoint. Follow along in the three files:

```
1. app.js:            app.use("/api/auth", userRoutes)          — prefix match, enter router
2. userRoutes.js:     router.post("/register",
                        validationMiddleware(registerUserSchema),  — Zod parse (Ch. 7)
                        register)                                  — controller
3. userController.js: register = catchAsync(async (req, res, next) => {
                        existing = await getUserByEmail(req.body.email)   — service call
                        if (existing) return next(new AppError("Email already in use", 400))
                        newUser = await createUser(req.body)              — service call
                        token = signToken(newUser.id, newUser.role)       — utils/jwt.js
                        res.cookie("jwt", token, getCookieOptions())
                        res.status(201).json({ status: "success", data: newUser })
4. userService.js:    createUser → bcrypt.hash(password, 10) → INSERT … RETURNING …
```

Things to notice as you read:

- The controller checks "email already in use" and translates it to a **400 with a friendly message** — that's exactly the "translate business ↔ HTTP" job.
- `createUser`'s `RETURNING id, first_name, …` deliberately **excludes `password_hash`** — the service never returns what the client must never see.
- `201` (Created) vs plain `200` — status codes are part of the API contract; the controller owns them.

Now skim `routes/productRoutes.js` and notice a routing subtlety: the admin routes (`/admin`, `/admin/low-stock`) are registered **before** `/:id`. Express matches top-down, so if `/:id` came first, `GET /api/products/admin` would match `/:id` with `id = "admin"` and hand `"admin"` to a SQL query expecting a number. Ordering static segments before parameter segments is a rule you'll reuse.

### Exercises

1. **Build a full triplet yourself** — a "health" endpoint. Create `GET /api/health` returning `{ status: "ok", uptime: process.uptime() }`. Do it *properly*: a `healthRoutes.js`, a controller, mounted in `app.js`. No service needed (no business logic — and realizing that is part of the lesson: layers are a discipline, not a ritual).
2. In `productRoutes.js`, move the `/:id` route above the `/admin` routes. Visit `/api/products/admin` and watch what breaks and *how* (read the SQL error). Revert.
3. Find one place where a controller contains something you now think belongs in a service, and write one sentence arguing why. (There isn't a clean-cut violation — the point is to exercise the judgment.)

---

## Chapter 6: Error Handling

**Open, in this order:** `utils/AppError.js` → `utils/catchAsync.js` → `middleware/errorMiddleware.js`

### The problem

Things fail: bad input, missing rows, dead database, bugs. Without a system you get three modes of failure — unhandled promise rejections that **crash the whole process** (one user's error kills everyone's requests), inconsistent error JSON that the frontend can't parse, and leaked stack traces revealing internals to attackers. This trio of tiny files prevents all three.

### `AppError` — errors that carry HTTP intent (11 lines)

```js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

- `status` auto-derives `"fail"` (4xx — client's fault) vs `"error"` (5xx — our fault), following the JSend convention the whole API uses.
- **`isOperational = true` is the crucial line.** It marks this as an *expected* error — bad password, empty cart, product not found — whose `message` was written *for the end user* and is safe to show. A `TypeError` from a bug has no such flag. The error middleware branches on exactly this (below).
- `Error.captureStackTrace(this, this.constructor)` — cosmetic: removes the `AppError` constructor itself from the stack so traces point at the line that *threw*.

### `catchAsync` — the 5-line fix for async Express (understand this one deeply)

Express (v4 semantics) does not catch rejected promises from `async` handlers. An unawaited rejection escapes the request cycle entirely. The fix:

```js
export default function catchAsync(fn) {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}
```

Read it slowly: `catchAsync` takes your async controller `fn` and returns a *new* normal-looking handler. When Express calls it, it invokes `fn` (getting a promise) and bolts `.catch(next)` on. Any `throw` or rejection anywhere inside — controller, service, `pool.query` — funnels into `next(err)` → the error middleware. This is a **higher-order function**, the same pattern as React's HOCs. Every async controller in the codebase is wrapped in it; that's the whole contract. Forgetting the wrapper on a new controller is *the* most common backend mistake in this architecture — the symptom is a request that hangs forever (the error escaped; no response was ever sent).

### `errorMiddleware` — the single exit for all failures

Branch by branch:

1. **`err instanceof ZodError`** → 400 with `err.issues` (the structured list of which fields failed and why). Validation middleware just calls `next(error)`; the *formatting* of validation failures lives here, once, instead of in 9 schema files.
2. **Production + `err.isOperational`** → forward `statusCode` + `message` (they were written to be shown).
3. **Production + not operational** (i.e., a bug) → log the real error server-side, return a generic 500 `"Something went wrong."`. Never leak internals.
4. **Development** → return everything including `stack`, because the developer is the audience.

**Data flow summary:** `throw new AppError(...)` in any service → bubbles up the promise chain → `catchAsync`'s `.catch(next)` → Express skips remaining middleware → `errorMiddleware` → JSON. One path, no exceptions (pun intended).

### Exercises

1. Remove `catchAsync` from the `login` controller (keep the `async`). Submit a wrong password. Watch the request hang and the backend log an unhandled rejection. Revert. Now you know the symptom by heart.
2. In a service, `throw new Error("boom")` (not `AppError`). Hit it with `NODE_ENV=development`, then with `NODE_ENV=production` (restart in between). Compare the two response bodies — that's `isOperational` at work. Revert.
3. Trigger a real ZodError (register with a 3-character password) and read the `errors` array shape in the response. The frontend forms rely on that shape.

---

## Chapter 7: Validation with Zod

**Open:** `middleware/validationMiddleware.js` (10 lines), then `validation/user.schema.js`, then skim the other schemas in `validation/`

### Why validate at the boundary?

Never trust the client. Not because users are malicious (some are), but because *anyone* can send *anything* to your API with `curl` — the React form is merely a suggestion. Validation at the API boundary guarantees that by the time code reaches controllers/services, the data has a known shape. That's why the middleware runs **before** the controller in every route chain.

### How the middleware works

```js
export default function validationMiddleware(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);   // ZodError → errorMiddleware → 400
    }
  };
}
```

Another higher-order function (spot the pattern from `catchAsync`): it takes a *schema* and returns a *middleware*. Two subtleties:

- **`req.body = schema.parse(req.body)`** — the parsed result *replaces* the body. This matters: Zod strips unknown keys by default. If a client sends `{ email, password, role: "ADMIN" }` to register, the `role` key never survives to `createUser`. That's a **mass-assignment attack** neutralized by one assignment.
- Failure doesn't respond here — it delegates to the error middleware (Chapter 6, branch 1). Formatting stays centralized.

### Reading a schema

```js
export const registerUserSchema = z.object({
  first_name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  password: z.string().min(6),
  phone: z.string().max(20).optional(),
});

export const updateProfileSchema = z.object({...}).partial();
```

- `.optional()` — this one field may be absent.
- `.partial()` — *every* field becomes optional: the right semantics for a PATCH (send only what changes). Compare with the service: `updateUserProfile` uses `COALESCE($1, first_name)` in SQL so absent fields keep their old values. Schema and query are designed as a pair.
- Note `.max(100)` mirrors `VARCHAR(100)` in the schema — validation limits should agree with column limits, otherwise Postgres throws an ugly length error the user can't act on.

Skim `validation/order.schema.js` and `booking.schema.js` on your own now — after `user.schema.js` they'll read instantly.

### Common mistakes

- Adding a route with a body but forgetting `validationMiddleware(...)` in the chain — nothing errors; you just silently accept garbage. When adding any POST/PATCH route, write the schema *first*.
- Validating but then using `req.query` unvalidated. This project validates bodies with Zod, and sanitizes query params manually in controllers (see `productController.getProducts`: `Math.max(parseInt(...) || 1, 1)`, `Math.min(..., 50)` — that `50` cap prevents `?limit=100000` from becoming a denial-of-service query).

### Exercises

1. Remove `validationMiddleware(registerUserSchema)` from the register route. Register with `password: "x"`. It succeeds(!). Then look in the DB at what got stored. Revert, and appreciate the guard.
2. With validation restored, try to give yourself `role: "ADMIN"` via curl on register:
   `curl -X POST localhost:5000/api/auth/register -H 'Content-Type: application/json' -d '{"first_name":"Eve","last_name":"X","email":"eve@x.com","password":"secret1","role":"ADMIN"}'` — then check the `users` table. The stripping behavior in action.
3. Add a `website: z.string().url().optional()` field to `updateProfileSchema`, and trace what *else* would need to change for it to persist (service SQL, DB column — Chapter 12 migration). You don't need to finish; the point is seeing the full chain a "simple field" touches.

---

## Chapter 8: Authentication — JWT, Cookies, bcrypt

**Open, in this order:** `utils/jwt.js` → `controllers/userController.js` (the `register`, `login`, `logout`, `getMe` functions and `getCookieOptions`) → `services/userService.js`

### The three sub-problems

"Login" is actually three separate problems, solved by three separate tools:

1. **Storing passwords** so a database leak doesn't leak passwords → **bcrypt**
2. **Proving identity on later requests** without re-sending the password → **JWT**
3. **Transporting that proof** so browser JS can't steal it → **HttpOnly cookie**

### bcrypt (in `userService.js`)

```js
const password_hash = await bcrypt.hash(password, 10);        // register
const ok = await bcrypt.compare(password, user.password_hash); // login
```

- Hashing is one-way: from `$2b$10$VG7jQtZw9...` you cannot recover `password123`.
- `10` is the **cost factor**: bcrypt runs 2¹⁰ internal rounds, taking ~100ms *on purpose*. Slowness is the feature — it turns a billion-guess offline attack into centuries. (This also means: never bcrypt inside a loop.)
- bcrypt generates a random **salt** per hash and embeds it in the output string. Two users with the same password get different hashes; precomputed "rainbow tables" are useless. That's why there's no `salt` column in the DB — it's inside the hash.
- Storage is `TEXT password_hash`, and `getUserById`'s SELECT list deliberately omits it. Only `getUserByEmail` (used by login/register, which need the hash or existence-check) returns full rows — and the login controller `delete user.password_hash` before responding.

### JWT (in `utils/jwt.js`)

```js
signToken(userId, role) → jwt.sign({ id, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
verifyToken(token)      → jwt.verify(token, JWT_SECRET)
```

A JWT is three base64url parts: `header.payload.signature`. The payload (`{ id, role, iat, exp }`) is **readable by anyone** — paste one into jwt.io and see. It is not encrypted; it is *signed*: the signature is an HMAC of header+payload with `JWT_SECRET`. Tamper with the payload (say, change `role`) and `verifyToken` throws, because you can't recompute the signature without the secret.

Why JWT instead of server-side sessions? **Statelessness**: the server stores nothing per user; identity is verified by math on each request. No session table, no session lookup query, trivial horizontal scaling. The trade-off — and you should be able to recite this — is **no server-side revocation**: a signed token is valid until `exp` no matter what. Two consequences visible in this codebase: (1) "logout" merely deletes the cookie (the token itself would still verify if someone had copied it), and (2) since `role` is *in the payload*, promoting or demoting a user only takes effect when they get a *new* token, i.e., next login (Chapter 9 revisits this).

### The cookie (in `getCookieOptions`)

```js
{ httpOnly: true,
  secure: NODE_ENV === "production",
  sameSite: COOKIE_SAME_SITE || "lax",
  maxAge: JWT_EXPIRES_IN_MS || 7 days }
```

Why a cookie and not `localStorage`? Because of **XSS**: any script that runs on your page (a compromised npm package, an injected `<script>`) can read `localStorage` and exfiltrate the token. An `httpOnly` cookie is invisible to JavaScript — `document.cookie` won't show it — yet the browser attaches it to every matching request automatically. That auto-attach is also why `axios` needs `withCredentials: true` and CORS needs `credentials: true` (Chapter 4): three flags, one feature.

- `secure` — HTTPS-only in production; allows plain HTTP locally.
- `sameSite: "lax"` — cookie not sent on cross-site POSTs, which blunts CSRF. `"none"` is needed only when frontend and backend are on different domains in production (Vercel + Render), and then `secure` must be true — the exact coupling from Chapter 2's common mistakes.
- Logout sets the cookie to `""` with `expires: new Date(0)` — you can't "delete" a cookie directly; you overwrite it with one that expired in 1970.

### The session-restore flow (`GET /auth/me`)

The cookie survives page reloads, but React state doesn't. So on every app load, `AuthContext` (Chapter 25) calls `/auth/me`: `protect` reads the cookie → `verifyToken` → `getUserById` → fresh user JSON. Anonymous visitors get a 401 — which is *normal*, not an error; the frontend axios interceptor specifically excludes `/auth` endpoints from its 401-redirect for exactly this reason (Chapter 24).

### One security nuance worth noticing

In `login`, both "no such user" and "wrong password" return the identical message `"Invalid email or password"` with 401. Distinct messages would let an attacker enumerate which emails are registered. (Registration's `"Email already in use"` *does* reveal existence — a known, accepted trade-off in most apps; the rate limiter caps how fast it can be abused for enumeration.)

### Exercises

1. Log in, open DevTools → Application → Cookies. Find `jwt`, note `HttpOnly ✓`. In the console run `document.cookie` — the token is absent. That's XSS protection you can see.
2. Copy the token value, paste into [jwt.io](https://jwt.io). Read your own `id`, `role`, `iat`, `exp`. Change `role` to `ADMIN` in the debugger, copy the tampered token back into the cookie (DevTools lets you edit it), and call `/api/auth/me`. 401 — signature verification in action.
3. Set `JWT_EXPIRES_IN=10s` and `JWT_EXPIRES_IN_MS=10000`, restart, log in, wait 10 seconds, click anything. Trace what happens: `verifyToken` throws `TokenExpiredError` → `catchAsync` → error middleware → 401 → the axios interceptor redirects to `/login`. Full circle. Revert.
4. In `psql`: `SELECT email, password_hash FROM users;` — confirm two seeded users with the same password (`password123`) have different hashes. Explain why in one word. (Salt.)

---

## Chapter 9: Authorization — `protect` and `restrictTo`

**Open:** `middleware/authMiddleware.js`, `middleware/restrictTo.js`, then re-read `routes/adminRoutes.js` and `routes/productRoutes.js`

Authentication asks *who are you*; authorization asks *are you allowed*. This project separates them into two composable middlewares:

### `protect` — authentication gate

```js
export const protect = catchAsync(async (req, res, next) => {
  const token = req.cookies.jwt;
  if (!token) return next(new AppError("User not logged in", 401));
  const decoded = verifyToken(token);   // throws if invalid/expired → catchAsync → 401-ish path
  req.user = decoded;                   // { id, role, iat, exp }
  next();
});
```

The key line is `req.user = decoded`. Express middlewares communicate **by decorating `req`** — this is the idiom (same as `cookieParser` adding `req.cookies`, multer adding `req.file`). Every downstream controller that needs the caller's identity reads `req.user.id`. Notice the services then scope queries by it: `WHERE user_id = $1`. That's what stops user A from fetching user B's orders — *ownership enforcement lives in the SQL*, not in the frontend.

### `restrictTo` — role gate

```js
export const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(new AppError("Forbidden", 403));
  next();
};
```

A curried function: `restrictTo("ADMIN")` *returns* the actual middleware, with `roles` captured in the closure. It **must** run after `protect` (it reads `req.user`) — order in the route chain is a dependency, not a style choice. Note the correct status semantics: 401 = "we don't know who you are", 403 = "we know exactly who you are, and no".

Also register the trade-off flagged in Chapter 8: `req.user.role` comes from the **token payload**, not the database. Demote an admin in the DB and their existing token keeps working until it expires or they re-login. The fix, if you ever need instant revocation, is to have `protect` re-fetch the user from the DB per request (one extra query per request — that's the price).

### Two granularities of protection

Compare the two patterns and know when to use each:

```js
// adminRoutes.js — protect the entire router:
router.use(protect, restrictTo("ADMIN"));

// productRoutes.js — protect per-route (public GET, admin-only POST on the same path):
router.route("/")
  .get(getProducts)                                     // anyone
  .post(protect, restrictTo("ADMIN"), validate, create) // admin only
```

### Exercises

1. As the customer `john@example.com` (password123), curl `GET /api/admin/stats` with your cookie: `curl -b "jwt=<token>" localhost:5000/api/admin/stats`. Confirm 403 (not 401). Log out entirely and repeat: 401 (not 403). Two different questions, two different answers.
2. Swap the order in `adminRoutes.js` to `router.use(restrictTo("ADMIN"), protect)`. Hit any admin route logged out and watch it crash reading `.role` of `undefined`. Revert. (Middleware order, lesson three.)
3. In psql, promote John: `UPDATE users SET role='ADMIN' WHERE email='john@example.com';` With John's *existing* session, try `/admin` in the UI. Explain what you observe using the token-payload trade-off above. (Then demote him back.)

---

# Week 3 — The Database

Set aside the JavaScript for a week. The schema is the *real* data model of the business; everything else is plumbing around it. Work inside `psql -U postgres -d gelana_db` with `backend/db/schema.sql` open beside you.

## Chapter 10: The Schema, Table by Table

**Open:** `backend/db/schema.sql`. In psql, `\dt` lists tables, `\d users` describes one.

### The entity-relationship picture

```
users ──1:N── addresses
  │ 1:1                                    categories ──1:N── products ──1:N── product_images
  ├── carts ──1:N── cart_items ──N:1──────────────────────────┤
  ├── wishlists ──1:N── wishlist_items ──N:1──────────────────┤
  ├── orders ──1:N── order_items ──N:1──────────────────────┤
  │      └──N:1── addresses                                   │
  ├── reviews ──N:1─────────────────────────────────────────┘
  └── bookings                    products ──1:N── product_translations
                                  categories ──1:N── category_translations
```

Patterns to internalize before the per-table detail:

- **Every table has `id SERIAL PRIMARY KEY`** — an auto-incrementing integer surrogate key. Simple, joinable, never changes even if an email or name does.
- **Container + items** appears three times (cart/cart_items, wishlist/wishlist_items, orders/order_items). That's how SQL models "a list of things per user": one row for the container, one row per element. There is no array column — relational databases prefer rows you can join, constrain, and index.
- **`ON DELETE CASCADE` is a policy decision, not decoration.** Delete a user → their addresses, carts, wishlists, bookings vanish automatically. But look where CASCADE is *absent*: `orders.user_id`, `order_items.product_id`, `reviews.user_id` have plain `REFERENCES`. Deleting a user with orders will *fail* — deliberately. Order history is a financial record; the schema physically refuses to orphan or destroy it.

### The tables

**`users`** — identity root. `email UNIQUE NOT NULL` (login key), `password_hash TEXT` (bcrypt output, Chapter 8), `role VARCHAR DEFAULT 'CUSTOMER'` (either `CUSTOMER` or `ADMIN`; checked by `restrictTo`), `is_active` (admin can disable an account without deleting history — soft-disable, same philosophy as product soft-delete), `email_verified` (schema supports it; no verification-email flow is implemented yet — a ready-made extension point), `created_at`/`updated_at` timestamps.

**`addresses`** — N per user (`user_id` FK, CASCADE). `is_default BOOLEAN` marks the preferred one. Orders reference an address ID, which raises a subtle design question worth pondering: if a user *edits* an address after ordering, the order's displayed address changes retroactively. Production systems usually *copy* address fields into the order (like `price_at_purchase` does for prices — see below). Recognizing that inconsistency is a mark of schema literacy.

**`categories`** — tiny lookup table, `name UNIQUE`. Products point at it; the products query joins to display the name.

**`products`** — the catalog heart. Note four columns closely:
- `price DECIMAL(10,2) CHECK (price >= 0)` — **never store money in FLOAT**; binary floats can't represent 0.1 exactly and rounding errors compound. `DECIMAL` is exact.
- `stock_quantity ... CHECK (stock_quantity >= 0)` — this constraint is the *last line of defense* against overselling. Even if every JS check failed, an `UPDATE` driving stock below zero throws. Defense in depth: the same rule exists in the service (friendly error) and in the schema (hard guarantee).
- `is_active BOOLEAN DEFAULT FALSE` — powers **soft delete**. "Deleting" a product (`productService.deleteProduct`) just flips this flag, because `order_items` rows still reference the product; a real DELETE would either fail (FK) or destroy purchase history.
- `rating DECIMAL(2,1)` — *denormalized*: it duplicates what `AVG(reviews.rating)` could compute. Why? The products list is read thousands of times for every review written; recomputing an AVG join on every listing is waste. The cost of denormalization is that it can drift — which is why `reviewService.refreshProductRating` recalculates it on every review create/delete. Denormalize → you must own the sync.

**`carts` + `cart_items`** — `carts.user_id UNIQUE` makes it one cart per user (that UNIQUE is what lets `getOrCreateCart` be simple). `cart_items UNIQUE (cart_id, product_id)` means "same product twice" is an *increment of quantity*, not a second row — the service enforces it in logic, and this constraint backs it in stone.

**`wishlists` + `wishlist_items`** — structurally the cart minus `quantity`. Compare the two schemas side by side; the delta *is* the feature difference.

**`orders` + `order_items`** — the immutable transaction record. `order_status VARCHAR DEFAULT 'pending'` drives the admin workflow (pending → shipped → delivered — and note `reviewService` only allows reviews when a `delivered` order exists: schema values become business gates). The single most instructive column in the whole schema is **`order_items.price_at_purchase`**: it copies the product's price *at checkout time*. If it instead joined to `products.price`, changing a price today would rewrite every historical receipt. Copy-on-write for facts-at-a-point-in-time; reference for living data. (Compare: the address is referenced, not copied — the inconsistency mentioned above.)

**`reviews`** — `rating INTEGER CHECK (1..5)`, plus `UNIQUE (user_id, product_id)` — one review per user per product, enforced even against race conditions where two requests pass the service's "already reviewed?" check simultaneously; the second INSERT hits the constraint and fails. App checks give nice errors; constraints give guarantees.

**`bookings`** — the repair-shop half. Self-contained: device fields, `service_type`, `problem_description`, `preferred_date DATE`, and a `status` with an inline `CHECK (status IN ('pending','reviewed','in_progress','completed','cancelled'))` — an enum-by-constraint. Adding a status literally requires a migration; that's friction, but it means no typo'd status ever enters the table. `admin_notes` is the admin↔customer communication channel.

**`product_images`** — gallery images (thumbnail lives on `products.thumbnail_url` for cheap list rendering — another read-path denormalization). `cloudinary_public_id` stores Cloudinary's handle so images can be *deleted* from Cloudinary later (the URL alone isn't the API handle). `display_order` = manual gallery sorting.

**Translation tables** (`product_translations`, `category_translations`, `review_translations`) — from migration 002; dissected in Chapter 31.

### Exercises

1. In psql, draw the schema yourself from `\d` output — don't peek at the diagram above. Then compare.
2. Try to violate three constraints and read each error: `INSERT INTO products (category_id, name, price) VALUES (1, 'X', -5);` · `UPDATE products SET stock_quantity = -1 WHERE id = 1;` · insert a duplicate review pair.
3. Try `DELETE FROM users WHERE id = 2;` (John has orders). Read the FK error and name the table that blocked it. Then explain why deleting user 3 (Jane, if she has no orders) *might* succeed and what would cascade.
4. Answer from the schema alone: can a product exist in two categories? Can an order exist with zero items? Can two users share a cart? (No / yes-briefly-during-checkout / no — find the exact schema lines proving each.)

---

## Chapter 11: Indexes, Constraints, and Triggers

**Open:** the bottom third of `schema.sql` (from `-- PERFORMANCE INDEXES`)

### Indexes: why these columns?

An index is a sorted lookup structure (a B-tree) that turns "scan every row" into "jump straight to matches" — O(n) → O(log n). The cost: each index slows every INSERT/UPDATE slightly and takes disk. So you index deliberately, and this schema's list is a tour of *what the app actually queries*:

| Index | Serves this query |
|---|---|
| `idx_products_category` | products filtered by category (every storefront visit) |
| `idx_cart_items_cart` | "load my cart" join |
| `idx_orders_user` | "my orders" page |
| `idx_product_images_product` | product-detail gallery |
| `idx_addresses_user` / `idx_bookings_user` | per-user lists |
| `idx_bookings_status` | admin filter-by-status dropdown |
| `idx_reviews_product` / `idx_reviews_user` | review list + rating recalc |

The rule of thumb you can extract: **index your foreign keys and anything in a hot WHERE clause.** (Postgres indexes primary keys and UNIQUE columns automatically — that's why there's no explicit index on `users.email`.)

The exotic one:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_products_name_trgm ON products USING gin (name gin_trgm_ops);
```

A normal B-tree index is useless for `ILIKE '%book%'` — a leading wildcard defeats sorted lookup (you can't binary-search for "contains"). The **trigram** index chops "MacBook" into 3-letter fragments (`mac`, `acb`, `cbo`, …) and indexes those, so substring search becomes an index operation. This is what makes the search box fast. It's a GIN (inverted) index — same family as full-text search indexes.

### The `updated_at` trigger

```sql
CREATE OR REPLACE FUNCTION update_timestamp() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION update_timestamp();
```

A trigger is code the *database* runs on events — here, before any UPDATE on `products`/`users`/`bookings`, overwrite `updated_at`. Why in the DB and not in every service query? Because services *forget* (several UPDATE queries in the services also set `updated_at = CURRENT_TIMESTAMP` manually — harmless belt-and-suspenders, but the trigger is what makes it *impossible* to forget, including for ad-hoc psql updates). `NEW` is the incoming row; `BEFORE UPDATE` lets you mutate it before it lands.

### Exercises

1. Run `EXPLAIN ANALYZE SELECT * FROM products WHERE name ILIKE '%book%';` — look for the index usage in the plan (with only ~20 seeded rows Postgres may still choose a sequential scan because the table is tiny; the *plan syntax* is what you're learning). Then `EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 2;`.
2. In psql: `UPDATE products SET price = price WHERE id = 1;` then check `updated_at` — the trigger fired even though *you* never touched the timestamp column.
3. The `orders` table has no index on `order_status`, yet `getAllOrders` filters by it. Write the `CREATE INDEX` you would add, and say why it's lower-priority than `idx_bookings_status` (hint: how many admins vs. how many customers hit those filters?).

---

## Chapter 12: Migrations

**Open:** `backend/src/db/migrate.js`, then both files in `backend/db/migrations/`

### The problem

`schema.sql` describes a *fresh* database. But production already has data — you can't drop and recreate. You need incremental, ordered, once-only changes: **migrations**. Real deployments live and die by this; the system here is ~80 lines and teaches the full concept.

### How the runner works — read `migrate.js` top to bottom

1. `ensureMigrationTable()` — `CREATE TABLE IF NOT EXISTS schema_migrations (name UNIQUE, applied_at)`. The database *itself* remembers which migrations ran. This bookkeeping table is the heart of every migration tool ever written (Rails, Prisma, Flyway — all have one).
2. `getAppliedMigrations()` — read those names.
3. List `db/migrations/*.sql`, **`.sort()`** — alphabetical order is execution order, which is why files are prefixed `001_`, `002_`. (Corollary: `010_` sorts before `002_`? No — but `10_` without the zero-pad *would*. Keep the three-digit convention.)
4. For each unapplied file: `applyMigration` wraps it in `BEGIN … COMMIT` and inserts its name into `schema_migrations` *inside the same transaction* — so "migration ran" and "migration recorded" are atomic. If the SQL fails → `ROLLBACK` → neither happened → server refuses to start (remember `server.js` awaits this before `listen`). A half-applied migration is the worst state a database can be in; the transaction makes it unrepresentable.
5. The bottom `if (import.meta.url === file://${process.argv[1]})` block is the Node idiom for "am I being run directly?" (Python's `if __name__ == "__main__"`). It makes the module dual-use: imported by `server.js` at boot, or run manually as `node src/db/migrate.js`.

### Reading the two real migrations

**`001_add_cloudinary_public_id.sql`** — adds a column, but wrapped in a `DO $$ ... IF NOT EXISTS (SELECT ... FROM information_schema.columns ...)` guard. Why guard when `schema_migrations` already prevents re-runs? Because this migration predates the runner (it was run by hand on some databases) — the guard makes it **idempotent**: safe regardless of history. Write all your migrations this way; it costs three lines and removes a whole class of deploy failures.

**`002_add_product_translations.sql`** — a complete feature migration worth studying as a template: creates three tables (`IF NOT EXISTS`), adds their indexes, then **backfills data** — copying every existing product/category name into an `'en'` translation row with `ON CONFLICT DO NOTHING`. Schema change + data migration in one atomic unit, so code that assumes "every product has an en translation" is true the moment the migration lands.

### Rules for writing your own

- Never edit an applied migration (it won't re-run — `schema_migrations` says it's done). Write a new one.
- Additive over destructive: add columns, don't drop, until all code that reads the old column is gone.
- Idempotent guards (`IF NOT EXISTS`, `ON CONFLICT DO NOTHING`) — see 001.
- Test locally by running `node src/db/migrate.js` twice; the second run must print "already applied" and change nothing.

### Exercises

1. `SELECT * FROM schema_migrations;` — read your own history.
2. Write `003_add_users_last_login.sql` adding a nullable `last_login TIMESTAMP` to `users`, with the 001-style guard. Boot the server and watch it apply. Run the runner again — no-op. (Keep or revert; it's harmless.)
3. Delete one row from `schema_migrations` (not the table it created!) and reboot. Watch the runner re-apply — and *survive*, because the migration was idempotent. Now you viscerally know why the guards matter.

---

## Chapter 13: How Rows Become JSON

**Open:** `services/bookingService.js` and `services/orderService.js` (`getUserOrders`), with the products list response from DevTools beside them

This short chapter closes the loop from database to API response — read it carefully because it explains several small patterns you'll now recognize everywhere.

### The pg result object

Every `pool.query(text, params)` resolves to a result object; the services almost always use `result.rows` (array of plain JS objects, one per row) — `rows[0]` for single-row queries. Column names become object keys *as Postgres returns them*: lowercase snake_case.

### Naming at the boundary: `AS "camelCase"`

The database speaks `snake_case`; JavaScript speaks `camelCase`. Where does the translation happen? **In the SELECT list** — look at `bookingService`:

```sql
SELECT device_type AS "deviceType", preferred_date AS "preferredDate", ...
```

The double quotes matter: unquoted identifiers are lowercased by Postgres, so `AS deviceType` would come back as `devicetype`. Quoted aliases preserve case. Doing the rename in SQL (rather than mapping in JS) means the service returns frontend-ready objects with zero transformation code. (You'll notice older services — cart, products — kept snake_case or renamed to different words like `stock_quantity AS stock`; the *frontend components were written against whichever shape their service emits*. The lesson: whatever convention you pick, the SELECT list is the contract. Changing an alias is an API-breaking change even though "the database didn't change.")

### Numbers that arrive as strings

pg returns `DECIMAL`/`COUNT(*)`/`SUM()` values as **strings** (`"2499.99"`), because JS numbers can't hold every exact decimal. See `adminService.getDashboardStats` — every stat is wrapped in `Number(...)` before returning, and `getAllOrders` uses `COALESCE(SUM(oi.quantity), 0)::int` (a SQL-side cast) instead. Two idioms, same purpose. Forget this and the frontend does `"100" + 1 === "1001"` — a classic.

### Building nested JSON in SQL: `json_agg`

`getUserOrders` returns orders each containing an `items: [...]` array — in **one query**:

```sql
COALESCE(
  json_agg(json_build_object('name', p.name, 'quantity', oi.quantity, ...))
  FILTER (WHERE oi.product_id IS NOT NULL),
  '[]'
) AS items
...
GROUP BY o.id, a.id
```

Unpack it: the joins produce one row per order-item; `GROUP BY o.id` collapses them back to one row per order; `json_agg(json_build_object(...))` folds each group's items into a JSON array; the `FILTER ... COALESCE ... '[]'` pair handles orders with zero items (LEFT JOIN produces one all-NULL item row — without the filter you'd get `[{null fields}]` instead of `[]`). The alternative — query orders, then loop querying items per order — is the **N+1 query problem**: 1 + N round-trips instead of 1. `json_agg` is the single most valuable advanced-SQL trick in this codebase.

### Exercises

1. In psql, run the `getUserOrders` query by hand (substitute `$1` → `2`). Then delete the `FILTER`/`COALESCE` wrapper and run again against a hypothetical empty order to see the `[{null…}]` artifact (you can create an empty order row manually, then clean it up).
2. Find every `Number(...)` conversion in `adminService.js` and explain, for each, what the raw pg value would have been.
3. In `bookingService.getUserBookings`, change `AS "deviceType"` to `AS deviceType` (no quotes). Load My Bookings in the UI and watch the field vanish (the component reads `.deviceType`, the API now sends `devicetype`). Revert. You just experienced "the SELECT list is the contract."

---

# Week 4 — Backend Features

You now have every tool needed to read any endpoint. This week applies them domain by domain. The pattern per chapter: read route → controller → service, trace one request, do the exercises. Chapters get shorter as your reading speed rises — that's by design.

## Chapter 14: Products — Search, Filter, Sort, Paginate

**Open:** `services/productService.js` (`getAllProducts`) — the most sophisticated query-builder in the codebase — with `controllers/productController.js` beside it.

### Dynamic SQL, done safely

The products endpoint accepts `?page&limit&search&category&sort&order`, all optional. The service builds the WHERE clause incrementally:

```js
const conditions = [];
const params = [locale];              // $1 is always locale
if (!includeInactive) conditions.push(`p.is_active = true`);
if (search) { params.push(`%${search}%`); conditions.push(`p.name ILIKE $${params.length}`); }
if (category && category !== "all") { params.push(category); conditions.push(`c.name = $${params.length}`); }
const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
```

Study the technique: **values go into `params` and the SQL text only ever contains `$N` placeholders.** `$${params.length}` computes the placeholder number as the array grows. User input *never* touches the SQL string — that is the entire defense against SQL injection, and `pg` enforces it by sending query text and values separately to Postgres (the values are never parsed as SQL).

But two inputs *can't* be parameterized: the ORDER BY column and direction — placeholders can only stand for values, not identifiers. Look at the solution:

```js
const SORT_MAP = { price: "p.price", name: "p.name", rating: "p.rating", newest: "p.created_at" };
const sortColumn = SORT_MAP[sort] || "p.created_at";
const sortOrder = order === "ASC" ? "ASC" : "DESC";
```

A **whitelist**: user input selects from a fixed map and is never itself interpolated. `?sort=; DROP TABLE products` maps to `undefined` → default. Memorize this pair of techniques (parameterize values, whitelist identifiers) — together they make dynamic SQL safe.

### Pagination and the double query

`LIMIT $n OFFSET $m` slices the page; a second `COUNT(*)` query with the *same* WHERE computes `totalPages`. The two run concurrently via `Promise.all` — they're independent, so waiting for them serially would just add latency. Note `countParams` is snapshotted *before* limit/offset are pushed — the count query must not receive pagination params. Meanwhile the controller clamps input: `page ≥ 1`, `1 ≤ limit ≤ 50` — the cap turns "?limit=999999" from a memory bomb into a normal request.

### The i18n joins

Both queries LEFT JOIN `product_translations pt ... AND pt.locale = $1` and select `COALESCE(pt.name, p.name) AS name`. Full story in Chapter 31; for now note only the shape: *translated if a row exists, English base otherwise, never NULL, never an error.*

### Create/update: transactions for dual writes

`createProduct` and `updateProduct` each write **two** tables (products + the `'en'` translation row) inside `BEGIN…COMMIT` on a dedicated `pool.connect()` client. Why a dedicated client? `pool.query()` may use a *different* connection per call, and transactions are per-connection state — `BEGIN` on connection A and `COMMIT` on connection B is nonsense. The pattern (connect → try BEGIN…COMMIT → catch ROLLBACK → finally release) appears identically in cart and checkout; learn it here, recognize it there. The update's translation write uses **upsert**: `INSERT ... ON CONFLICT (product_id, locale) DO UPDATE` — one statement that means "insert or overwrite," relying on the UNIQUE constraint from migration 002.

Also revisit `deleteProduct` — it's an UPDATE (`is_active = false`), the soft delete whose *reason* you learned in Chapter 10 (order history FKs).

### Exercises

1. In the browser: `localhost:5000/api/products?search=book&sort=price&order=ASC&page=1&limit=5`. Predict the SQL that ran (write it out), then add a temporary `console.log(dataQuery, params)` in the service and check yourself.
2. Attempt injection: `?category=x' OR '1'='1`. Explain from the code why it returns zero products rather than everything (the whole string went in as *one value* compared against `c.name`).
3. Add a `stock` option to `SORT_MAP` (`p.stock_quantity`). Verify with `?sort=stock`. That's a complete, safe feature in two lines — because the architecture made the safe path the easy path.
4. In `createProduct`, add `throw new Error("chaos")` between the two INSERTs. Create a product via the admin UI, confirm the error, then check both `products` and `product_translations` in psql: *neither* has the row. Delete the throw. That's atomicity you've now witnessed.

## Chapter 15: Cart & Wishlist

**Open:** `services/cartService.js`, then skim `services/wishlistService.js` as its simpler sibling. Routes/controllers are routine by now — skim them.

### `getOrCreateCart` — lazy initialization

Nobody creates a cart at signup; the cart springs into existence on first touch (`SELECT`; if empty, `INSERT ... RETURNING`). Backed by `carts.user_id UNIQUE` (Chapter 10). This *find-or-create* idiom is everywhere in real systems. (Sharp eye: two truly simultaneous first-touches could race — both SELECT nothing, both INSERT, one hits the UNIQUE constraint and errors. Low-stakes here; the fix would be `INSERT ... ON CONFLICT (user_id) DO NOTHING RETURNING` — the upsert you met in Chapter 14.)

### `addToCart` — a transaction with business rules inside

Read it as a checklist: BEGIN → product exists? → current stock? → already in cart (then new quantity = existing + added)? → `newQuantity > stock` → friendly `AppError` 400 with the stock number in the message (the frontend surfaces this string directly) → UPDATE or INSERT → COMMIT. Note *the stock check and the write happen inside one transaction* so the answer can't go stale mid-operation.

`getCart` returns a *joined* view (cart_items × products): live `price`, `name`, `image`, and current `stock` per row — the cart never stores prices, so a price change is instantly reflected in everyone's cart (contrast with `price_at_purchase` freezing it at checkout — Chapter 10's copy-vs-reference distinction again).

### Wishlist = cart minus quantity

Same container/items shape, same get-or-create, same join-for-display, no quantity math or stock checks. Read `wishlistService.js` in five minutes and confirm every line is a simplification of something you just read. This "diff-reading" against a known file is the fastest way to consume similar code — use it deliberately from now on.

### Exercises

1. Via the UI, add an item with only 8 in stock, then try to set quantity to 9. Find the exact line in `cartService` that produced the message you saw.
2. In psql, lower a product's stock *below* what's already in your cart. Reload the cart page — what happens? (Nothing blocks the *display*; the checkout is where it will fail — Chapter 16. Design question to sit with: should the cart warn earlier? Where would you add it?)
3. Wishlist has no "clear all" endpoint but cart does. Add `DELETE /api/wishlists` end to end (route → controller → service). Model each layer on the cart's version. ~15 lines total.

## Chapter 16: Checkout — The Most Important Transaction in the App

**Open:** `services/orderService.js` → `userCheckout`. Read it twice before continuing.

### Why this must be atomic

Checkout performs **four writes that must stand or fall together**: create the order row, create N order_items, decrement N stocks, clear the cart. Imagine a crash midway with no transaction: an order exists with no items; stock decremented but no order; a cart cleared for a failed order — every partial state is a real-money bug. Hence one transaction wrapping everything.

### Walk the steps

```
BEGIN
1. SELECT cart items JOIN products (price, stock, name)  ← current truth
2. empty cart? → AppError 400 → (caught below) ROLLBACK
3. per item: stock < wanted? → AppError 400 with product name & remaining
4. total = Σ price × quantity                            ← computed SERVER-side
5. INSERT orders (user_id, address_id, total) RETURNING
6. per item: INSERT order_items (price_at_purchase = current price)
             UPDATE products SET stock = stock - quantity
7. DELETE cart_items
COMMIT → return order
(catch → ROLLBACK → rethrow; finally → client.release())
```

Three security/correctness observations to internalize:

- **The client never sends prices or totals.** The request body is just `{ addressId }` (check `validation/order.schema.js` and the checkout frontend — Chapter 28). The server re-reads prices from the DB and computes the total. Any design where the client posts `total: 0.01` and the server trusts it is broken; this is the canonical e-commerce vulnerability, avoided by construction.
- **`price_at_purchase`** is copied here — the moment the Chapter 10 column earns its keep.
- **The `CHECK (stock_quantity >= 0)` backstop.** Two simultaneous checkouts for the last unit can both pass step 3 (each read stock=1 before either wrote). One commits; the other's UPDATE tries to drive stock to −1 and the constraint aborts it → ROLLBACK → clean failure instead of overselling. The JS check gives the friendly message; the constraint gives the guarantee. (A stricter fix is `SELECT ... FOR UPDATE` row-locking in step 1 — worth knowing the name even though this codebase relies on the constraint.)

Then read `getUserOrders` (the `json_agg` query you dissected in Chapter 13) and the two admin functions (`getAllOrders`, `updateOrderStatus`) — nothing new in them, which is the point: by now they're transparent.

### Exercises

1. Inject `throw new Error("crash")` between the order INSERT and the items loop. Check out via the UI. Verify in psql: no order row, stock unchanged, cart intact. Remove. (Same drill as Chapter 14 ex. 4 — this time narrate each ROLLBACK'd write.)
2. Set a product's stock to 1, add 3 to your cart, checkout. Match the error to the exact service line.
3. Trace `addressId` end-to-end with grep: `Delivery.jsx` (selection) → `Checkout.jsx` payload → `order.schema.js` → controller → `userCheckout` param → `orders.address_id` column. Write the seven hops on paper. This is the full-stack tracing skill the whole guide builds toward.

## Chapter 17: Bookings

**Open:** `services/bookingService.js`, `routes/bookingRoutes.js`, `validation/booking.schema.js`

The repair-booking domain is the cleanest CRUD in the project — a good self-test: read the service and predict each route's middleware chain before opening the routes file.

What deserves attention:

- **Ownership in every WHERE.** `getUserBooking` is `WHERE id = $1 AND user_id = $2` — not "fetch by id, then compare owner in JS." The DB-level scoping means a wrong-owner request behaves *identically* to a nonexistent id (404), leaking nothing. Same in `deleteUserBooking`.
- **State-based permission:** users may cancel only `pending` bookings (`if status !== 'pending' → 400`). Once an admin marks it `reviewed`, the shop may have ordered parts — the state machine (`pending → reviewed → in_progress → completed | cancelled`, enforced by the CHECK constraint) encodes the business process.
- **`COALESCE($1, status)` partial updates** in `adminUpdateBooking` — send only `status`, only `adminNotes`, or both; whichever is NULL keeps its old value. The SQL twin of Zod's `.partial()` (Chapter 7).
- The camelCase `AS "..."` aliasing throughout — Chapter 13 in the wild.

### Exercises

1. Book a repair in the UI; as admin set it `in_progress`; as the user try to cancel. Trace the 400's origin line.
2. Add a `cancelled_reason TEXT` column via a new migration (Chapter 12 skills), expose it in `adminUpdateBooking`, and display it in `MyBookings.jsx`. This is your first full-stack schema-to-UI feature — budget an hour.

## Chapter 18: Reviews

**Open:** `services/reviewService.js`, `routes/reviewRoutes.js`

Three ideas concentrate here:

1. **Purchase-gated writes.** `createReview` first queries: does a `delivered` order by this user containing this product exist? No → 403. The review's *right to exist* is derived from order data — cross-domain business rules live in services, which is exactly why services (not controllers) own SQL.
2. **Double duplicate defense:** the service's SELECT check (friendly 400 "already reviewed") + the `UNIQUE (user_id, product_id)` constraint (race-proof guarantee) — Chapter 10's pairing, third sighting.
3. **Denormalization maintenance:** after every create/delete, `refreshProductRating` recomputes `products.rating` from `AVG(rating)::numeric(2,1)`. The Chapter 10 promise ("denormalize → own the sync") kept in code.

Also note `deleteReview`'s dual permission: owner **or** ADMIN role — a two-condition authorization check done in the service because it needs the row's `user_id` first.

**Exercise.** As Jane (who has no delivered orders), POST a review via curl and confirm the 403. Then in psql set one of John's orders to `delivered`, review as John, and watch `products.rating` change in psql before/after. Delete the review; watch it change back.

## Chapter 19: The Admin API

**Open:** `services/adminService.js`, `routes/adminRoutes.js`

You've seen the admin *variants* inside each domain (products, orders, bookings). `adminService` holds what's left — the dashboard aggregates and user management:

- **`getDashboardStats`** — six scalar subqueries in one round-trip (`(SELECT COUNT(*) FROM orders) AS total_orders, ...`). One query beats six for latency; each subquery is independent so Postgres evaluates them all in a single pass over the plan. Note every result flows through `Number(...)` — the pg-strings gotcha from Chapter 13.
- **`getRevenueByMonth`** — `DATE_TRUNC('month', created_at)` buckets timestamps by month, `TO_CHAR(..., 'Mon')` renders "Jan"; grouped and summed for the Recharts chart (Chapter 30). SQL does the aggregation; the frontend only draws.
- **`getAllUsers`** — pagination again (same shape as products), plus a correlated subquery `(SELECT COUNT(*) FROM orders WHERE user_id = users.id) AS "orderCount"` — per-row aggregation without a GROUP BY.
- **`updateUserStatus`** — the soft-disable switch (`is_active`) from Chapter 10.

And the route file's headline: `router.use(protect, restrictTo("ADMIN"))` guards the *entire router* in one line (Chapter 9's pattern A).

**Exercise.** Add an admin stat: `pending_bookings` count. One subquery in `getDashboardStats`, one `Number(...)`, then (after Chapter 30) one card in `Dashboard.jsx`.

## Chapter 20: Image Upload — Multer + Cloudinary

**Open, in order:** `config/cloudinary.js` → `middleware/uploadMiddleware.js` → `routes/productImageRoutes.js` → `controllers/productImageController.js` → `services/productImageService.js`

### Why Cloudinary exists in this stack

The original design stored uploads in `backend/uploads/` (the static mount from Chapter 4 is its fossil). That breaks in production: PaaS filesystems (Render, Heroku) are **ephemeral** — every deploy wipes the disk, taking user uploads with it. Cloudinary moves images to a dedicated service: persistent, CDN-distributed, and with on-the-fly transformation (Chapter 32 exploits that). The migration script `backend/scripts/migrateImages.js` was the one-time bridge for pre-existing local images.

### The upload pipeline

An admin uploading a gallery image triggers this chain:

```
multipart/form-data POST /api/products/:productId/images
  → protect → restrictTo("ADMIN")
  → uploadProductImage.single('image')        ← multer intercepts the file field named "image"
      · fileFilter: MIME whitelist (jpeg/png/webp) or AppError 400
      · limits: 5 MB cap
      · CloudinaryStorage: streams the file to Cloudinary as it arrives
        - folder "gelana/products"
        - upload-time transformation: w_1200/c_limit/q_auto/f_auto (never store a 20MB original)
        - public_id: timestamp + slugified original name
      · on success, multer sets req.file = { path: <secure URL>, filename: <public_id>, ... }
  → validationMiddleware (body fields like alt_text)
  → controller reads req.file.path → service INSERTs into product_images
```

Key insight: **the API server never writes the image to its own disk** — `multer-storage-cloudinary` is a storage *engine* that pipes the incoming stream straight to Cloudinary's API. The server handles only metadata. And `cloudinary_public_id` is persisted (migration 001!) because deleting from Cloudinary later requires the public_id, not the URL.

Note also `express.Router({ mergeParams: true })` — this is the nested-resource router from Chapter 4; without that flag, `req.params.productId` would be undefined here.

Ordinary product *thumbnails* take a different path: the admin form uploads via this same endpoint or pastes a URL into `thumbnail_url` — check `ProductFormModal.jsx` when you reach Chapter 30 to see the client side.

### Exercises

1. Upload a `.gif` — trace the rejection to the `fileFilter` line. Upload a 6 MB file — different error, from `limits`.
2. After a successful upload, find the asset in your Cloudinary dashboard; compare its dimensions with the original file (the 1200px cap applied at upload).
3. In the DB, confirm the new `product_images` row has both `image_url` and `cloudinary_public_id`, and explain (one sentence) why storing only the URL would make future deletion impossible.

---

# Week 5 — Frontend Foundations

Switch hats. You now know exactly what every API endpoint expects and returns — which means every frontend file you read this week is *half-familiar before you open it*. That was the point of doing the backend first.

## Chapter 21: How React Renders This App

**Open, in order:** `frontend/index.html` → `frontend/src/main.jsx` → `frontend/vite.config.js`

### The SPA premise

`index.html` is the **only** HTML page in the entire application. Look at it: a `<div id="root"></div>` and a `<script type="module" src="/src/main.jsx">`. Every "page" you navigate to — products, cart, admin — is JavaScript swapping components inside that one div. That's what *Single-Page Application* literally means, and it has two consequences you'll meet later: the server must be told to serve `index.html` for *any* URL (the `vercel.json` rewrite — Chapter 36), and "navigation" is a JS illusion managed by React Router (Chapter 22).

### `main.jsx` — the four lines that start everything

```jsx
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
```

- `createRoot(...).render(...)` — hands the root div to React; from here on, React owns that DOM subtree. You never touch the DOM directly again (no `document.querySelector` in components) — you describe UI as a function of state, and React reconciles the real DOM to match.
- `import "./index.css"` — pulls in Tailwind (the whole styling system arrives via this one side-effect import — same pattern as `dotenv/config` in Chapter 1; recognize it).
- **`<StrictMode>`** — development-only checks. The one behavior you *must* know: it **mounts every component twice** and runs effects twice in dev. If you ever wonder "why does my `useEffect` fetch fire twice locally but once in production?" — this is why, and it's diagnostic, not a bug: effects should be written to tolerate re-runs (notice the `cancelled` flag pattern in `Products.jsx`, Chapter 27).
- There is no `<App />` here — the top component is `RouterProvider`, because in this app *the router is the root*. (`app/App.jsx` exists but nothing imports it — dead code; see Appendix C.)

### The mental model to carry forward

React re-renders a component when (1) its state changes (`useState`/`useReducer` setter called), (2) its parent re-renders, or (3) a context it consumes changes value. Every performance and bug conversation in Weeks 5–7 reduces to those three triggers. When data changes, you never *command* the UI to update — you change state, and the render function re-runs producing new JSX, which React diffs against the previous output and patches into the DOM.

### `vite.config.js`

Three lines of substance: the React plugin (JSX compilation + Fast Refresh — edit a component and it hot-swaps without losing state), the Tailwind v4 plugin (no `tailwind.config.js` needed; theme lives in `index.css` via `@theme`), and the **`@` alias** → `src/`. That alias is why you see two import styles in the codebase: `@/components/ui/button` (alias, used by shadcn components) and `../../components/ui/button` (relative). Both resolve identically; `jsconfig.json` teaches the editor the alias so autocomplete works.

### Exercises

1. Run `npm run build`, open `dist/` — find your entire app as a few hashed JS/CSS files, and `index.html` referencing them. This is what actually deploys.
2. Add `console.log("render")` at the top of the `Home` component function body. Load the page — count the logs (StrictMode double-render). Build for production preview (`npm run preview`) and count again. Remove it.

## Chapter 22: Routing & Layouts

**Open:** `src/app/router.jsx` — read the whole route tree slowly — then `src/ui/Layout.jsx`, `src/ui/FocusedLayout.jsx`, `src/features/auth/ProtectedRoute.jsx`, `src/features/admin/AdminRoute.jsx`, `src/ui/ScrollToTop.jsx`

### The route tree is the app's table of contents

`createBrowserRouter` receives one nested array — and the nesting *is* the UI nesting. Sketch of the actual tree:

```
<AppProviders>                     ← no path: a "layout route" that only wraps
 ├─ path:"/" <Layout>              ← navbar + footer world
 │   ├─ index → Home
 │   ├─ products, products/:id, cart, wishlist          (public)
 │   └─ orders, order/:id, profile, editprofile,
 │      my-bookings                 (each wrapped in <ProtectedRoute>)
 ├─ <FocusedLayout>                ← minimal chrome: no navbar/footer
 │   ├─ login, signup, checkout, order/confirmation
 │   ├─ booking, booking/confirmation   (protected)
 │   └─ * → PageNotFound
 └─ path:"/admin" <AdminRoute><AdminLayout>   ← role-gated world
     ├─ index → Dashboard
     └─ products, categories, orders, bookings, users, settings
```

### How nesting renders: `<Outlet />`

A parent route's element renders, and wherever it places `<Outlet />`, the matched child appears. Open `Layout.jsx`:

```jsx
<ScrollToTop /> <Navbar /> <main><Outlet /></main> <Footer />
```

Navigate from `/products` to `/cart` and only the `Outlet` content swaps — Navbar and Footer don't remount. `AppProviders` is the extreme case: **an element with no path at all**, existing purely so every route in the app renders inside its providers (Chapter 23). This "pathless layout route" is the architectural trick to remember.

### Why two layouts?

`FocusedLayout` strips the navbar/footer for login, signup, and checkout. This is a conversion-funnel decision borrowed from Shopify/Stripe checkouts: at the moment of payment or signup, every extra link is an exit door. Implementing it as a *second layout route* (rather than `if (isCheckout) hideNavbar` inside one layout) keeps both layouts trivial.

### Route guards as components

`ProtectedRoute` (11 lines) is the whole client-side auth story:

```jsx
const { isAuthenticated, loading } = useAuth();
if (loading) return <Spinner />;
if (!isAuthenticated) return <Navigate to="/login" />;
return children;
```

The `loading` check matters more than it looks: on a hard refresh, the `/auth/me` call (Chapter 25) is in flight for a moment — without the spinner branch, every refresh of `/orders` would bounce a *logged-in* user to `/login` before the check completed. `AdminRoute` adds the role tier: not logged in → `/login`; logged in but not ADMIN → `/` (silently — don't advertise admin URLs). Note `replace` on those Navigates: the redirect *replaces* the history entry so Back doesn't loop.

And remember Chapter 9: these guards are **UX, not security**. Anyone can flip `isAuthenticated` in devtools and see the admin *shell* — but every API call behind it still hits `protect`/`restrictTo` and returns 401/403. The server is the enforcement; the client is the courtesy.

`ScrollToTop` — a 10-line utility: `useLocation()` + `useEffect` → `window.scrollTo(0,0)` on every pathname change, because SPAs don't reset scroll on "navigation" (there's no page load). Rendered once inside `Layout`.

### Exercises

1. Delete `<ProtectedRoute>` around `orders` (keep `<Orders />`). Log out, visit `/orders` — the page shell renders, then the API 401s and the axios interceptor bounces you to `/login` anyway. Server-side enforcement observed. Restore.
2. Navigate around with DevTools Network open, "Doc" filter — confirm zero document requests after the first load. Then hard-refresh on `/products/3` and explain why the dev server still serves the page (Vite does SPA fallback in dev; `vercel.json` does it in prod).
3. Add a route `/about` under `Layout` rendering an inline `<div>About</div>`. Confirm navbar/footer wrap it automatically. Remove it (or keep it and make it a real page later).

## Chapter 23: The Provider Tree (`AppProviders`)

**Open:** `src/app/AppProviders.jsx`

```jsx
<LanguageProvider>
  <AuthProvider>
    <AddressProvider>
      <CartProvider>
        <WishlistProvider>
          <OrderProvider>
            <BookingProvider>
              <Outlet />
```

### Why Context at all?

The cart badge lives in the Navbar; items are added from ProductCard; the cart page mutates quantities; checkout clears it. Without context you'd pass cart state down through every intermediate component ("prop drilling") or lift it awkwardly. Context is React's dependency-injection: a Provider high in the tree, `useCart()` anywhere below.

### The order is a dependency graph, not a style choice

Read the nesting as "inner may depend on outer":

- `LanguageProvider` outermost — *everything* translates, including error messages inside CartProvider (`t("cart.failedToLoad")`).
- `AuthProvider` second — Cart, Wishlist, Order, Booking all call `useAuth()` to know *whose* data to fetch and to reload when the user changes.
- Swap Cart above Auth and `useAuth()` inside CartProvider returns `undefined` → the guard clause in the hook throws "used outside AuthProvider". The tree order **is** the dependency order.

### The custom-hook-with-guard pattern

Every context ships a hook (`useAuth`, `useCart`, `useLanguage`…):

```jsx
function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) throw new Error("CartContext was used outside of CartProvider");
  return context;
}
```

Components import the hook, never the raw context — one import, and misuse fails loudly at dev time instead of producing mysterious `undefined` errors three components deep.

### The trade-off you should be able to state

When a context's `value` changes, **every consumer re-renders**. Add to cart → new `cartItems` → Navbar badge, cart page, and any ProductCard using `useCart` re-render. At this app's scale that's nothing. If it grew 10×, the options in order of reach: split contexts by change-frequency (state that changes often vs. actions that never do), memoize the `value` object, or graduate to a subscription-based store (Zustand/Redux — Chapter 33 discusses why they weren't used here).

### Exercise

Move `CartProvider` outside `AuthProvider` and load the app. Read the exact error and identify which guard threw it. Restore. (Sixty seconds, permanent memory.)

## Chapter 24: The API Layer (`axios.js`)

**Open:** `src/lib/axios.js` — 37 lines; after Week 2 you can annotate every one. Then any one `*Service.js` file (e.g. `features/auth/authService.js`).

### One client, two interceptors

```js
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`,
  withCredentials: true,
});
```

- Single configured instance; every service imports `api`, nobody calls `axios.get` raw. Change the base URL or add a header once, and the whole app follows — this file is the frontend twin of `app.js`.
- **`withCredentials: true`** — the third leg of the cookie tripod (with CORS `credentials: true` and the httpOnly cookie, Chapters 4/8). Without it the browser neither stores nor sends the `jwt` cookie cross-origin, and login "works" but nothing stays logged in. When auth mysteriously breaks, audit all three legs.

**Request interceptor** — stamps `X-Locale: <localStorage gelana_locale>` onto every request. This is the entire client half of DB-backed translations (Chapter 31): the products controller reads this header. One interceptor, zero per-call code.

**Response interceptor** — two jobs:

1. *Error normalization:* copies `error.response.data.message` (the backend's `AppError` message) onto `error.message`, so every component can show `err.message` without digging into axios internals. This is why the friendly "Only 8 left" from `cartService` (backend) surfaces verbatim in the UI.
2. *Global 401 handling:* an expired/invalid session on any protected call → hard redirect to `/login`. Read the exclusions carefully, they encode real reasoning: `/auth/*` endpoints are exempt (`/auth/me` 401s for every anonymous visitor — that's normal; a wrong password on login must stay on the form), and it won't redirect if you're already on `/login`. Miss those exclusions and anonymous users would be redirect-looped on every page load.

### The service-module convention

Each feature folder has a `*Service.js`: thin, named async functions that call `api` and unwrap the response envelope (`response.data.data` for JSend-style endpoints; note `productService` endpoints return the result bare — the unwrapping mirrors each backend controller's shape, another instance of "the response shape is the contract"). Components never import axios; they import their feature's service. That keeps URL strings and response-shape knowledge in one file per domain — when the backend changes, one file to fix.

### Exercises

1. In the Network tab, click any request → Headers. Find `X-Locale` and `Cookie: jwt=...` on the request. Switch language, repeat, watch the header change.
2. Remove `withCredentials: true`. Log in (it *succeeds* — the response arrives), then reload: logged out, and every protected call 401s. Explain each observation, then restore. This is the most common full-stack auth bug in deployment; now you've produced it on purpose.
3. Temporarily delete the `isAuthEndpoint` exclusion, log out, and load the home page. Enjoy the redirect behavior as an anonymous user. Restore.

---

# Week 6 — Frontend State & Features

You now know how the app boots, routes, and talks to the API. This week connects UI components to the server-backed state machines that power every customer feature.

## Chapter 25: Auth State — Context + Reducer, Line by Line

**Open, in this order:** `features/auth/authReducer.js` → `features/auth/AuthContext.jsx` → `features/auth/authService.js` → `features/auth/Login.jsx`

### Why this exists

Authentication in React needs to answer three questions on every page: *Is anyone logged in? Who? Is the session still being restored?* Those answers must be available in the Navbar, route guards, cart loader, and checkout — without prop-drilling. `AuthContext` is the single source of truth for identity on the client.

The cookie (Chapter 8) proves identity to the **server**. React state proves identity to the **UI**. They must stay in sync: login sets both; logout clears both; page reload restores from the cookie via `/auth/me`.

### The reducer — predictable state transitions

```js
export const initialState = { user: null, loading: false, error: null };

export function authReducer(state, action) {
  switch (action.type) {
    case "auth/start":
      return { ...state, loading: true, error: null };
    case "auth/success":
      return { ...state, loading: false, error: null, user: action.payload };
    case "auth/fail":
      return { ...state, error: action.payload, loading: false };
    case "auth/logout":
      return { ...state, user: null, error: null, loading: false };
    // ...
  }
}
```

**Why a reducer instead of three `useState` calls?** Login, register, and profile update all follow the same pattern: start → API → success or fail. A reducer forces every transition through named actions, so you can't accidentally set `loading: false` while leaving a stale `user`. The trade-off: slightly more boilerplate than raw `useState`. At this scale, the clarity wins.

Notice `auth/updateProfile` exists in the reducer but **no action dispatches it** — profile updates go through `auth/success` with the full user object from the API. That's harmless dead code; see Appendix C.

### AuthContext — wiring actions to the API

Read `AuthProvider` as four responsibilities:

1. **`useReducer(authReducer, initialState)`** — holds `{ user, loading, error }`.
2. **Action functions** (`login`, `register`, `updateUser`, `logout`) — each dispatches `auth/start`, calls `authService`, then `auth/success` or `auth/fail`. They **re-throw** errors after dispatching fail so the form component can show inline feedback *and* the global error state updates.
3. **`useEffect` on mount** — the session-restore loop:
   ```js
   useEffect(() => {
     async function checkAuth() {
       dispatch({ type: "auth/start" });
       try {
         const user = await authService.getMe();
         dispatch({ type: "auth/success", payload: user });
       } catch {
         dispatch({ type: "auth/logout" });
       }
     }
     checkAuth();
   }, []);
   ```
   This runs once when the app loads. The cookie may still be valid even though React state was wiped by the refresh. `/auth/me` is the bridge. Failure is **not** an error condition — anonymous visitors hit this path on every visit; the catch dispatches logout (user stays `null`) without setting `error`.
4. **`isAuthenticated = state.user !== null`** — derived, not stored. One definition, no drift.

**Who calls AuthContext?** `ProtectedRoute`, `AdminRoute`, `Navbar`, `CartProvider` (via `useAuth().user`), `Login`, `Signup`, `Profile`, `EditProfile`. **Who AuthContext calls:** only `authService.js` → `lib/axios.js` → backend `/api/auth/*`.

### authService — thin HTTP wrapper

Every function is one line of HTTP plus envelope unwrapping:

```js
async function login(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data.data;   // JSend: { status, data: user }
}
```

The service knows URLs and response shapes. The context knows when to set loading. The component knows how to render errors. Three layers, same pattern as backend routes/controllers/services.

### Login.jsx — the consumer pattern

Typical form flow:

```jsx
const { login, loading, error } = useAuth();
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    await login({ email, password });
    navigate(from || "/");      // redirect after success
  } catch {
    // error already in context; optional local handling
  }
};
```

The component never touches axios. It calls `login()` and reacts to `loading`/`error` from context.

### Data flow: login end to end

```
User submits Login form
  → AuthContext.login()
  → dispatch auth/start (loading=true, Navbar may show spinner)
  → authService.login → POST /api/auth/login (cookie set by browser)
  → dispatch auth/success (user object in state)
  → isAuthenticated=true → ProtectedRoute passes → CartProvider's useEffect([user]) fires → GET /api/cart
```

### Common mistakes

- Calling `authService.login` directly from a component, bypassing context — the cookie gets set but React state never updates; UI thinks you're logged out until refresh.
- Forgetting that `loading` is true during `/auth/me` on every page load — route guards must check it (Chapter 22).
- Storing the JWT in React state or localStorage — this project deliberately does not; the cookie is the token store.

### Debugging

| Symptom | Check |
|---|---|
| Logged out after refresh | Network tab: does `/auth/me` send `Cookie: jwt=...`? Is `withCredentials: true`? |
| Infinite redirect to `/login` | axios interceptor + broken cookie; see Chapter 24 ex. 2 |
| `loading` never becomes false | `/auth/me` hanging; backend down or CORS blocking |
| Login succeeds but cart empty | `CartProvider` depends on `user`; confirm `auth/success` ran |

Set breakpoints in: `AuthContext.jsx` line 59 (`getMe`), `authReducer` switch cases, `axios.js` response interceptor.

### Exercises

1. In `authReducer`, add a `console.log(action.type)` at the top of the switch. Register, log in, refresh, log out — write down the action sequence for each. You should see `auth/start` → `auth/success` on refresh when logged in, and `auth/start` → `auth/logout` when anonymous.
2. Comment out the mount `useEffect` in `AuthProvider`. Log in, navigate to `/orders`, hard-refresh. You're bounced to login despite a valid cookie — because `isAuthenticated` is false until something calls `getMe`. Restore.
3. In `Login.jsx`, log `error` from `useAuth()` on every render. Submit wrong password — confirm the normalized message from Chapter 24's interceptor appears.

---

## Chapter 26: Cart State — Server-Synced Context

**Open:** `features/cart/cartReducer.js` → `features/cart/CartContext.jsx` → `features/cart/cartService.js` → `features/cart/Cart.jsx`

### Why server-synced?

The cart lives in PostgreSQL (`carts` + `cart_items`, Chapter 10). React state is a **cache** of that data — not the source of truth. If you only updated local state on "Add to Cart," closing the browser would lose items, and two devices would diverge.

This architecture choice: **optimistic UI is skipped in favor of authoritative reloads**. After every mutation, the context re-fetches the full cart from the API. Slightly more network traffic; zero stale-price or stale-stock bugs.

### cartReducer — local mirror of server rows

The reducer handles `cart/init` (full replace from API), increment/decrement/remove (local updates after successful API calls), and `cart/clear`. Notice `cart/addItem` exists but **`addItem` in the context never dispatches it** — it always does `getCart()` then `cart/init`. The addItem reducer path is legacy/unused; the live path is init-only after mutations.

### CartContext — the server-sync pattern

The template every server-backed context follows:

```js
useEffect(() => {
  async function loadCart() {
    if (!user) {
      dispatch({ type: "cart/init", payload: [] });
      return;
    }
    const cart = await cartService.getCart();
    dispatch({ type: "cart/init", payload: cart });
  }
  loadCart();
}, [user]);   // re-load when auth changes
```

**`[user]` dependency** — log in → cart loads; log out → cart clears to `[]`. Without it, user A would see user B's cart after account switch on the same browser.

Each action (`addItem`, `increaseQuantity`, …):

1. `requireAuth()` → redirect to `/login` if anonymous (client-side UX; API would 401 anyway).
2. Call `cartService` mutation.
3. Either re-fetch full cart (`addItem`) or dispatch a targeted reducer action (`removeItem`, `increaseQuantity`).
4. Set `isLoading` / `error` around the try block.

**Derived state** at the bottom:

```js
const totalItems = cartItems?.reduce((sum, item) => sum + item.quantity, 0);
const totalPrice = cartItems?.reduce((sum, item) => sum + item.price * item.quantity, 0);
```

Totals are computed client-side from live prices in the cart response — not stored separately. If the backend changes a price, the next `getCart()` updates totals automatically.

### Who calls whom

```
ProductCard.addItem → CartContext.addItem → cartService.addToCart → POST /api/cart/items
Cart.jsx.increaseQuantity → CartContext → PATCH /api/cart/items/:productId
Navbar (badge) → useCart().totalItems
Checkout.jsx → useCart().cartItems, clear()
```

### Common mistakes

- Optimistically incrementing quantity without re-fetching after `addItem` — stock errors from the backend won't reflect until manual refresh.
- Using `item.id` vs `item.product_id` interchangeably — the codebase handles both (`item.product_id || item.id`) because joined cart rows use `product_id` but product objects from the catalog use `id`. When adding features, pick one and stick to it.
- Calling cart APIs while logged out — `requireAuth` redirects, but direct service calls would 401 and trigger the global redirect.

### Debugging

- Network tab: every cart action should show the matching REST call, then often a follow-up `GET /api/cart`.
- If totals look wrong: log `cartItems` — check whether `price` is a string from pg (should be number in cart join; if not, `"10" * 2` coercion may surprise you).
- Stock error message not showing: confirm `error.response.data.message` path; axios interceptor copies it to `err.message`.

### Exercises

1. In `addItem`, comment out the `getCart()` reload and dispatch `cart/addItem` with the product instead. Add an item, then change its price in psql. Reload the cart page — local state shows the old price until full refresh. Restore the reload.
2. Log out with items in cart. Log in as a different user. Confirm cart is empty (different `user_id` in DB). Log back as the first user — items return.
3. Add `console.log` in `cartReducer` for every action type. Click through add, increase, decrease, remove. Map each UI click to reducer action.

---

## Chapter 27: Products UI — URL as State

**Open:** `features/products/Products.jsx` → `features/products/ProductFilters.jsx` → `features/products/productService.js` → `features/products/ProductCard.jsx`

### Why URL as state?

Filters (`q`, `category`, `sort`, `page`) live in the **query string**, not React state:

```js
const [searchParams, setSearchParams] = useSearchParams();
const q = searchParams.get("q") || "";
const page = Math.max(parseInt(searchParams.get("page")) || 1, 1);
```

**Problems this solves:**

1. **Shareable links** — `/products?category=Electronics&sort=price` bookmarked or sent to a friend loads the same view.
2. **Back button works** — browser history entries correspond to filter changes.
3. **Single source of truth** — no sync bugs between `useState` and the URL.

The trade-off vs. global state (Redux): slightly more verbose reads/writes via `searchParams`. For read-heavy listing pages, URL state is the industry default.

### Products.jsx — fetch loop

```js
useEffect(() => {
  let cancelled = false;
  async function loadProducts() {
    setIsLoading(true);
    const data = await getProducts({ page, search: q, category, sort, order: ... });
    if (!cancelled) {
      setProducts(data.products);
      setTotalPages(data.totalPages);
    }
  }
  const timer = setTimeout(loadProducts, q ? 400 : 0);
  return () => { cancelled = true; clearTimeout(timer); };
}, [q, category, sort, page]);
```

Three patterns worth memorizing:

1. **`cancelled` flag** — if the user types quickly, an older request finishing after a newer one must not overwrite state. StrictMode double-mounting makes this essential in dev.
2. **400ms debounce on search only** — instant load when changing category/sort/page; delayed load when typing in the search box (avoids one API call per keystroke).
3. **`order` derived from `sort`** — price and name sort ASC; everything else DESC. This mirrors backend defaults (Chapter 14).

### ProductFilters.jsx — writing URL params

```js
const updateParam = (key, value, defaultValue) => {
  setSearchParams((prev) => {
    if (value && value !== defaultValue) prev.set(key, value);
    else prev.delete(key);
    prev.delete("page");   // any filter change → back to page 1
    return prev;
  });
};
```

Deleting params when they match defaults keeps URLs clean (`/products` instead of `/products?category=all&sort=newest`).

Categories load once from `GET /api/categories` — separate from the product query because categories change rarely and the filter dropdown needs the full list.

### ProductCard — composition of contexts

One card uses four systems:

- `useCart().addItem` — server mutation
- `useWishlist().toggleWishlist` — server mutation
- `getImageUrl(product.image, 400)` — Cloudinary transforms (Chapter 32)
- `useLanguage().t` — i18n labels
- `Link to={/products/${product.id}}` — client navigation

`e.preventDefault()` on the Add/Wishlist buttons stops the outer `Link` from navigating when clicking actions.

### Locale header — invisible i18n wire

You won't see locale passed in `getProducts()` — it's automatic. The axios request interceptor (Chapter 24) sends `X-Locale`. The backend controller reads it:

```js
const locale = req.headers["x-locale"] || "en";
```

Switch language in the Navbar → next products request returns translated names from `product_translations` (Chapter 31).

### Exercises

1. Load `/products?q=book&page=2`. Change sort. Confirm URL loses `page` and resets to page 1. Explain why `updateParam` deletes `page`.
2. Type quickly in search. Watch Network tab — requests should debounce, not fire per key.
3. Switch to Amharic (`am`). Reload products. Inspect request headers for `X-Locale: am`. Compare product names with English.
4. Remove the `cancelled` check. Search "a", then quickly "ab", then "abc". Observe race: an older response can flash wrong results. Restore.

---

## Chapter 28: The Checkout Wizard

**Open:** `features/checkout/Checkout.jsx` → `Contact.jsx` → `Delivery.jsx` → `Payment.jsx` → `features/order/OrderContext.jsx`

### Why a multi-step wizard?

Checkout collects contact info, delivery address, and payment UI — but **only addressId is sent to the backend**. The steps exist for UX (progressive disclosure, validation per step) and demonstration (real payment integration would be a separate PCI-compliant service).

Understanding what's real vs. cosmetic is critical:

| Step | Stored in React | Sent to API |
|---|---|---|
| Contact | `contact` state | No |
| Delivery | `delivery.addressId`, `deliveryMethod` | **`addressId` only** |
| Payment | `payment` state (card fields) | No |

The backend checkout (Chapter 16) reads cart + address from the DB and computes totals. Contact and payment are frontend-only for this learning project.

### Checkout.jsx — step machine

```js
const [step, setStep] = useState(1);
// step 1 → ContactStep, step 2 → DeliveryStep, step 3 → PaymentStep

const handlePlace = useCallback(async () => {
  const payload = { addressId: delivery.addressId };
  const newOrder = await createOrder(payload);
  clear();   // cart cleared client-side after server cleared it in transaction
  navigate("/order/confirmation", { state: { order: newOrder, frontendContext: { contact, delivery } }, replace: true });
}, [...]);
```

**Rules of Hooks note:** the empty-cart early return is *after* all hooks. Moving it above `useState` calls would violate React's rules and crash.

### Delivery.jsx — AddressContext integration

```js
const { addresses, createAddress } = useAddress();
useEffect(() => {
  if (!data.addressId && addresses.length > 0) {
    const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
    onChange({ ...data, addressId: defaultAddr.id });
  }
}, [addresses, ...]);
```

Checkout **depends on AddressProvider** (Chapter 23 order: Auth → Address → Cart). Users can add an address inline via `AddressForm` without leaving checkout.

Delivery method (`standard` / `express`) is validated client-side but **not persisted** — the backend has no delivery_method column. Adding it would be a migration + service change exercise.

### OrderContext — create + refetch

```js
const createOrder = async (orderData) => {
  const response = await orderService.createOrder(orderData);
  await fetchOrders();   // refresh list with json_agg items
  return response.data;
};
```

After checkout, `fetchOrders` ensures `/orders` shows the new order with line items without a manual refresh.

### Full checkout trace

```
PaymentStep "Place Order"
  → Checkout.handlePlace
  → OrderContext.createOrder({ addressId })
  → orderService.createOrder → POST /api/orders/checkout
  → orderService.userCheckout (BEGIN…COMMIT, Chapter 16)
  → CartContext.clear → DELETE /api/cart
  → navigate /order/confirmation with order in location.state
```

### Common mistakes

- Expecting contact fields in the order record — they're only in `location.state` for the confirmation page display.
- Forgetting to create an address before checkout — Delivery step blocks continue without `addressId`.
- Calling `clear()` before `createOrder` succeeds — would empty the cart even if checkout fails. Read the order: create first, clear on success.

### Exercises

1. Add `console.log(payload)` in `handlePlace`. Complete checkout. Confirm payload is `{ addressId: <number> }` only.
2. In psql, set cart item quantity above stock. Attempt checkout. Trace error from `orderService.userCheckout` to the red alert on PaymentStep.
3. Remove `AddressProvider` from `AppProviders` temporarily. Start checkout step 2. Read the context guard error. Restore.
4. On confirmation page, refresh. Notice order details may vanish (state is in memory). Fix would be: confirmation route reads `/order/:id` from URL instead of `location.state` — sketch that change in comments.

---

## Chapter 29: Orders, Wishlist, Addresses, Booking UI

This chapter ties together the remaining customer features using the patterns you've already learned. Read each folder as a variation on Context + Service + Protected Route.

### Orders

**Open:** `features/order/Orders.jsx`, `OrderDetails.jsx`, `orderService.js`

- `OrderProvider` loads orders when `user` changes (same `[user]` pattern as cart).
- List page maps `orders` from context; detail page likely fetches by id or reads from list — trace `OrderDetails.jsx` with grep for `useParams`.
- Backend returns nested `items` via `json_agg` (Chapter 13) — the UI renders `order.items.map(...)` without a second fetch.

**Exercise.** Find where order status badges get their color. Change `pending` to show a different style. Trace status values to `orders.order_status` in schema.

### Wishlist

**Open:** `features/wishlist/WishlistContext.jsx`, `Wishlist.jsx`, `WishlistItem.jsx`

Structurally identical to cart (Chapter 26) with these deltas:

- `toggleWishlist` — add if absent, delete if present (no quantity).
- After every toggle, full reload from API (same authoritative pattern).
- `ProductCard` checks `wishlistItems.some(item => item.id === product.id)`.

**Exercise.** Wishlist had no "clear all" on the backend when the guide was written — you added `DELETE /api/wishlists` in Chapter 15 ex. 3. Wire a "Clear wishlist" button in `Wishlist.jsx` calling `clearWishlist()`.

### Addresses

**Open:** `features/user/addresses/AddressContext.jsx`, `AddressList.jsx`, `AddressForm.jsx`, `addressService.js`

Unlike cart, address mutations **update local reducer state** after success (`address/add`, `address/update`, `address/delete`) instead of always re-fetching. `setDefaultAddress` calls `loadAddresses()` because default status affects multiple rows.

Used by: Profile page, Checkout Delivery step (Chapter 28).

Backend: `addressService.js` scopes all queries `WHERE user_id = $1` (Chapter 9 ownership pattern).

**Exercise.** Create an address on Profile. Confirm it appears in checkout without refresh (shared context). Delete it on Profile; return to checkout — default selection should update.

### Booking UI

**Open:** `features/booking/Booking.jsx`, `MyBookings.jsx`, `BookingContext.jsx`, `bookingService.js`

- `Booking.jsx` — form → `createBooking` → navigate to confirmation.
- `MyBookings.jsx` — list from context, cancel calls `deleteBooking` (only `pending` on backend).
- Context uses optimistic prepend on create: `setBookings(prev => [response.data, ...prev])` — unlike cart, no full reload. Simpler domain, lower consistency risk.

**Exercise.** Book a repair. As admin, set status to `in_progress`. As user, try cancel — 400 from backend. Find the line in `bookingService.js`.

### Feature folder reading order (customer UI)

For any new domain feature, read in this order:

1. `*Service.js` — API contract
2. `*Context.jsx` + reducer if present — state rules
3. Page component — UI
4. Backend triplet — verify assumptions

---

# Week 7 — Cross-Cutting Systems

## Chapter 30: The Admin Dashboard

**Open:** `features/admin/AdminRoute.jsx` → `AdminLayout.jsx` → `dashboard/Dashboard.jsx` → `adminService.js` → skim each `*Management.jsx`

### Why a separate admin shell?

Admin pages need different navigation (sidebar vs. storefront navbar), different authorization (ADMIN role), and data-dense tables — not the marketing layout. `AdminRoute` + `AdminLayout` isolate that world under `/admin/*`.

```jsx
// AdminRoute.jsx — two-tier guard
if (!isAuthenticated) return <Navigate to="/login" />;
if (user.role !== "ADMIN") return <Navigate to="/" replace />;
```

Remember: **UX guard only**. Every admin API call still hits `protect` + `restrictTo("ADMIN")` on the server.

### Dashboard.jsx — parallel data fetching

```js
const [statsRes, revenueRes, lowStockRes] = await Promise.all([
  adminService.getStats(),
  adminService.getRevenue(),
  getLowStockProducts(),
]);
```

Three independent endpoints, one loading spinner — same `Promise.all` pattern as product pagination (Chapter 14). Stats map to `adminService.getDashboardStats` SQL (Chapter 19). Revenue feeds Recharts `AreaChart`. Low stock reuses the product admin endpoint.

### Management pages — CRUD pattern

Each `*Management.jsx` follows:

1. `useEffect` fetch list (with pagination/search where applicable).
2. Table from `@/components/ui/table`.
3. Modal or inline form for create/edit (`ProductFormModal.jsx` is the richest example).
4. Status toggles / delete with `ConfirmDialog`.
5. Errors via `Alert` + server message.

**ProductFormModal** — worth reading for image handling:

- Thumbnail: paste URL **or** upload via `POST /api/products/:id/images` (Chapter 20).
- Client-side validation mirrors Zod limits (name min 3, price > 0).
- `createProduct` / `updateProduct` from `productService.js` — admin endpoints under `/api/products/admin`.

### Admin debugging

| Issue | Likely cause |
|---|---|
| 403 on all admin API calls | Logged in as CUSTOMER; or token has stale role (Chapter 9 ex. 3) |
| Dashboard empty chart | No orders in DB yet; seed data helps |
| Image upload fails | Cloudinary env vars; file size/MIME (Chapter 20) |

### Exercises

1. Add the `pending_bookings` stat from Chapter 19 exercise. Display a fifth card on Dashboard.
2. In `ProductsManagement.jsx`, trace delete — confirm it calls soft-delete (PATCH/deactivate), not hard DELETE.
3. Open admin as customer via URL only (`/admin`). Confirm redirect to `/`. Open Network — confirm no admin API calls fired before redirect.

---

## Chapter 31: The Multilingual System, End to End

**Open:** `i18n/index.js` → `i18n/LanguageContext.jsx` → `i18n/locales/en.js` (skim structure) → `ui/LanguageSwitcher.jsx` → backend `productService.getAllProducts` (COALESCE join)

### Two halves of i18n

This app implements **two complementary strategies**:

| Layer | Mechanism | What it translates |
|---|---|---|
| **UI strings** | Custom `t("key.path")` + locale JS objects | Buttons, labels, errors, page titles |
| **Database content** | `product_translations` / `category_translations` + `X-Locale` header | Product names, descriptions, category names |

Why not one system? UI text changes in code deploys; product text changes in the admin CMS/DB without redeploying frontend bundles. Mixing them would force database lookups for "Login" button text — wasteful.

### LanguageContext — how `t()` works

```js
const t = (keyString) => {
  const keys = keyString.split(".");
  let value = locales[locale];
  for (const key of keys) value = value?.[key];
  if (value === undefined) {
    // fallback chain: current locale → en → raw key
  }
  return value;
};
```

- Locale stored in `localStorage` key `gelana_locale` — survives refresh.
- `document.documentElement.lang = locale` — accessibility + SEO hint.
- Dot-path keys: `t("products.title")` → `locales.en.products.title`.

**Why not i18next/react-i18next?** For three static locale files and no pluralization rules complex enough to need ICU, a 40-line context avoids another dependency. Trade-off: no lazy-loaded locales, no nested plural/gender grammar — acceptable here.

### Adding a UI translation

1. Add key to `locales/en.js`, `am.js`, `om.js`.
2. Replace hardcoded string with `t("your.key")`.
3. Switch language in UI — no backend change.

### DB-backed translations

Migration 002 created `product_translations(product_id, locale, name, description)` with UNIQUE `(product_id, locale)`.

Backend query pattern:

```sql
LEFT JOIN product_translations pt ON p.id = pt.product_id AND pt.locale = $1
SELECT COALESCE(pt.name, p.name) AS name, ...
```

No translation row → English base from `products.name`. Admin create/update writes the `'en'` row in the same transaction (Chapter 14).

Reviews can have `review_translations` for localized comment text — same COALESCE idea where implemented.

### LanguageSwitcher

Calls `setLocale(code)` → context updates → **all `t()` consumers re-render** → axios interceptor reads new `localStorage` on **next** request → product names update on next fetch (not instant for already-loaded products until refetch).

### Exercises

1. Add `t("nav.about")` to all three locale files. Add a Navbar link using it.
2. Switch to `om`, load products. In psql: `SELECT * FROM product_translations WHERE locale='om' LIMIT 5;` — if empty, you see English fallback. Insert one Oromo name manually; reload products.
3. Remove `X-Locale` from axios interceptor. Switch language — UI strings change, product names don't. Restore.

---

## Chapter 32: Images & Performance

**Open:** `utils/getImageUrl.js` → `utils/imageOptimization.js` → `ProductCard.jsx` (img tag) → `backend/middleware/uploadMiddleware.js`

### Three image sources

```
1. Cloudinary URL (res.cloudinary.com/...)  → CDN, transformations
2. Local path (/uploads/...)                → prepended with VITE_API_URL (legacy)
3. External absolute URL (https://...)      → passed through unchanged
```

### Client-side Cloudinary transforms

Both `getImageUrl.js` and `imageOptimization.js` inject transformations after `/image/upload/`:

```
f_auto   — WebP/AVIF for supporting browsers
q_auto   — smart compression
c_limit  — don't upscale small images
w_{n}    — width cap (400 cards, 200 thumbnails, 800 detail)
```

Example: `getImageUrl(product.image, 400)` on ProductCard — smaller payload on listing pages.

If URL already contains `f_auto` or `q_auto` (upload-time transforms from Chapter 20), skip re-injection to avoid duplicate path segments.

### Performance practices in this codebase

| Technique | Where |
|---|---|
| Lazy image loading | `loading="lazy"` on ProductCard |
| Pagination | Products API `limit` max 50 |
| Debounced search | Products.jsx 400ms |
| Skeleton placeholders | `SkeletonProductCard` while loading |
| `Promise.all` | Dashboard, product count+data queries |
| DB indexes | Chapter 11 |
| Denormalized `products.rating` | Avoid AVG on every list |
| `thumbnail_url` on products | List view skips gallery join |

### What's not optimized (extension points)

- No React.memo on ProductCard — fine at ~12 items per page; would matter at 100+.
- No virtualized lists — pagination handles scale.
- No service worker / offline cache.
- Locale file imports are eager — all three locales in initial bundle.

### Exercises

1. Log output of `getImageUrl` with and without width param on the same Cloudinary URL. Compare string length and loaded bytes in Network tab.
2. Replace `getImageUrl` with raw `product.image` on ProductCard. Measure LCP on a slow 3G throttle (DevTools).
3. Find one component using `getOptimizedImageUrl` vs `getImageUrl` — grep both. Consider consolidating (Appendix C quirk).

---

# Week 8 — Mastery

## Chapter 33: Third-Party Packages, Taught in Context

Don't memorize this chapter — use it as a reference while tracing code. Every package below appears in `package.json` and is **actually imported** somewhere, except where noted.

### Backend

| Package | Problem it solves | Used in | Key APIs | Alternatives | Docs |
|---|---|---|---|---|---|
| **express** | HTTP server, routing, middleware | `app.js`, all routes | `app.use`, `Router`, `req/res` | Fastify, Hono, Koa | [expressjs.com](https://expressjs.com/) |
| **pg** | PostgreSQL driver + pool | `db/connection.js`, all services | `Pool`, `pool.query`, `pool.connect` | Prisma, Drizzle, node-postgres alternatives | [node-postgres.com](https://node-postgres.com/) |
| **dotenv** | Load `.env` into `process.env` | `server.js` (side-effect import) | `import "dotenv/config"` | `--env-file` flag, platform inject | [github.com/motdotla/dotenv](https://github.com/motdotla/dotenv) |
| **jsonwebtoken** | Sign/verify JWT | `utils/jwt.js` | `jwt.sign`, `jwt.verify` | jose, PASETO | [github.com/auth0/node-jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) |
| **bcrypt** | Password hashing | `userService.js` | `hash`, `compare` | argon2, scrypt | [npm bcrypt](https://www.npmjs.com/package/bcrypt) |
| **cookie-parser** | Parse `Cookie` header → `req.cookies` | `app.js` | middleware function | manual parse (don't) | [expressjs.com/resources/middleware/cookie-parser](https://expressjs.com/resources/middleware/cookie-parser.html) |
| **cors** | Cross-origin browser permission | `app.js` | `cors({ origin, credentials })` | manual headers | [expressjs.com/resources/middleware/cors](https://expressjs.com/resources/middleware/cors.html) |
| **helmet** | Security HTTP headers | `app.js` | `helmet(options)` | manual headers | [helmetjs.github.io](https://helmetjs.github.io/) |
| **morgan** | Request logging | `app.js` | `morgan(format)` | pino-http, winston | [github.com/expressjs/morgan](https://github.com/expressjs/morgan) |
| **express-rate-limit** | Brute-force throttling | `app.js` on auth routes | `rateLimit({ windowMs, max })` | redis-based limiter | [npm express-rate-limit](https://www.npmjs.com/package/express-rate-limit) |
| **zod** | Runtime schema validation | `validation/*.schema.js` | `z.object`, `.parse`, `.partial()` | Joi, Yup, Valibot | [zod.dev](https://zod.dev/) |
| **multer** | Multipart file parsing | `uploadMiddleware.js` | `multer({ storage }).single('image')` | busboy, formidable | [github.com/expressjs/multer](https://github.com/expressjs/multer) |
| **cloudinary** + **multer-storage-cloudinary** | Cloud image storage | `config/cloudinary.js`, upload middleware | SDK config, `CloudinaryStorage` | S3, Uploadthing | [cloudinary.com/documentation](https://cloudinary.com/documentation) |
| **nodemon** (dev) | Restart on file change | `npm run dev` | CLI | node --watch, tsx | [nodemon.io](https://nodemon.io/) |
| **googlethis** | — | **Not imported anywhere** | — | — | Dead dependency; safe to remove |

**Common mistake:** Upgrading Express 4 → 5 without checking route syntax changes — this project uses Express 5 (`"express": "^5.2.1"`). Middleware signatures are the same; watch for deprecated APIs in release notes.

### Frontend

| Package | Problem it solves | Used in | Key APIs | Alternatives | Docs |
|---|---|---|---|---|---|
| **react** + **react-dom** | UI rendering | everywhere | `useState`, `useEffect`, `useReducer`, `createContext` | Preact, Solid | [react.dev](https://react.dev/) |
| **react-router-dom** v7 | Client routing | `router.jsx`, layouts, guards | `createBrowserRouter`, `Outlet`, `useNavigate`, `useSearchParams` | TanStack Router, wouter | [reactrouter.com](https://reactrouter.com/) |
| **axios** | HTTP client + interceptors | `lib/axios.js`, all `*Service.js` | `axios.create`, interceptors | fetch, ky, RTK Query | [axios-http.com](https://axios-http.com/) |
| **vite** | Dev server + bundler | `vite.config.js` | `defineConfig`, plugins | webpack, Parcel | [vite.dev](https://vite.dev/) |
| **tailwindcss** v4 + **@tailwindcss/vite** | Utility CSS | `index.css`, components | `@theme`, class names | CSS modules, styled-components | [tailwindcss.com](https://tailwindcss.com/) |
| **@radix-ui/react-*** | Accessible headless UI | `components/ui/*` | Dialog, Select, Dropdown primitives | Headless UI, Ariakit | [radix-ui.com](https://www.radix-ui.com/) |
| **class-variance-authority**, **clsx**, **tailwind-merge** | Conditional classes | `components/ui/button.jsx`, `lib/utils.js` | `cva`, `cn()` | — | shadcn pattern |
| **lucide-react** | Icons | Navbar, cards, admin | named icon imports | heroicons | [lucide.dev](https://lucide.dev/) |
| **recharts** | Admin revenue chart | `Dashboard.jsx` | `AreaChart`, `ResponsiveContainer` | Chart.js, Visx | [recharts.org](https://recharts.org/) |

**Why not Redux/Zustand?** Seven context providers cover shared state with zero boilerplate. The app has no time-travel debugging requirement and no extremely frequent cross-feature updates. Context + reducer was chosen for **pedagogical clarity** — you see exactly where cart state lives.

### Exercise

Pick one package you haven't used before. Grep the repo for its import. Read one call site and the official docs page for that API. Write three sentences: what it does here, what would break if removed, one alternative.

---

## Chapter 34: Request Flow Diagrams

Use these as maps when tracing bugs. Follow the arrows in the actual code until the diagram matches reality.

### Generic authenticated mutation

```
User action (click)
    ↓
React component event handler
    ↓
Context action (e.g. addItem)
    ↓
feature *Service.js
    ↓
lib/axios.js (+ X-Locale, Cookie, withCredentials)
    ↓
Express app.js middleware chain
    ↓
Route → protect → restrictTo? → validate? → controller
    ↓
Service (SQL / business rules)
    ↓
PostgreSQL
    ↓
JSON response { status, data, message? }
    ↓
axios response interceptor (normalize error.message)
    ↓
Context dispatch / setState
    ↓
React re-render
```

### Login

```
Login.jsx submit
  → AuthContext.login
  → POST /api/auth/login
  → userController.login
  → userService.getUserByEmail + bcrypt.compare
  → signToken → res.cookie('jwt') + res.json({ data: user })
  → auth/success
  → isAuthenticated true
  → CartProvider useEffect([user]) → GET /api/cart
```

### Register

```
Signup.jsx → POST /api/auth/register
  → validationMiddleware(registerUserSchema)
  → createUser (bcrypt.hash + INSERT)
  → signToken + cookie (auto-login)
  → auth/success
```

### Product listing (with locale)

```
Products.jsx useEffect
  → getProducts({ page, search, category, sort })
  → GET /api/products?...
  → Headers: X-Locale: am, Cookie: jwt (if logged in)
  → productController.getProducts
  → productService.getAllProducts (dynamic SQL + translation JOIN)
  → { products, total, totalPages }
  → setProducts / setTotalPages
```

### Add to cart

```
ProductCard handleAdd
  → CartContext.addItem
  → POST /api/cart/items { productId, quantity }
  → cartController → cartService.addToCart (transaction + stock check)
  → GET /api/cart (reload)
  → cart/init
  → Navbar badge updates (totalItems)
```

### Checkout

```
PaymentStep onPlace
  → OrderContext.createOrder({ addressId })
  → POST /api/orders/checkout
  → orderService.userCheckout (BEGIN: order + items + stock + clear cart COMMIT)
  → CartContext.clear
  → navigate /order/confirmation
```

### Booking

```
Booking.jsx submit
  → BookingContext.createBooking
  → POST /api/bookings
  → bookingService.createBooking (INSERT)
  → prepend to bookings state
  → /booking/confirmation
```

### Image upload (admin)

```
ProductFormModal file input
  → FormData + POST /api/products/:id/images
  → protect + restrictTo ADMIN
  → multer CloudinaryStorage (stream to CDN)
  → productImageService INSERT product_images
  → returns image URL
```

### Language switch

```
LanguageSwitcher click
  → setLocale('am')
  → localStorage + document.lang
  → all t() re-render
  → next API request: X-Locale: am
  → COALESCE(pt.name, p.name) returns translation
```

### Admin CRUD (product create)

```
ProductFormModal submit
  → createProduct (POST /api/products/admin)
  → protect + restrictTo + validate
  → productService.createProduct (transaction: products + product_translations)
  → 201 + product JSON
  → onSaved() refetch list
```

---

## Chapter 35: The Debugging Playbook

### The investigation order

When something breaks, ask in this sequence:

1. **Browser console** — React errors, CORS messages?
2. **Network tab** — Did the request fire? Status code? Response body? Request headers (Cookie, X-Locale)?
3. **Backend terminal (morgan)** — Did the request reach Express? Which route?
4. **Database** — Run the query manually in psql with the same params.
5. **Compare to a working flow** — login works but cart doesn't? Diff the middleware chains.

### Breakpoints worth knowing

| File | Line / function | When to break |
|---|---|---|
| `lib/axios.js` | request interceptor | Locale/cookie not attached |
| `lib/axios.js` | response interceptor | 401 redirect loops |
| `AuthContext.jsx` | `checkAuth` | Session restore issues |
| `CartContext.jsx` | `addItem` | Cart sync bugs |
| `productService.js` (BE) | `getAllProducts` | Wrong filters/SQL |
| `orderService.js` (BE) | `userCheckout` | Checkout failures |
| `errorMiddleware.js` | all branches | Unexpected 500 shape |
| `authMiddleware.js` | `protect` | 401 on protected routes |

### Inspecting state

- **React DevTools** → Components → select `AuthProvider` / `CartProvider` → read hooks state.
- **Application tab** → Cookies → `jwt` presence, flags.
- **psql** — `\d table`, `SELECT * FROM ... WHERE user_id = 2`.
- **Temporary logging** — `console.log` in controller *before* service call to see `req.body`, `req.user`.

### Common failure catalog

| Symptom | Root cause | Fix location |
|---|---|---|
| CORS error in browser | `FRONTEND_URL` mismatch or cors disabled | `app.js`, env |
| Cookie not sent | Missing `withCredentials` or wrong `SameSite` | `axios.js`, env |
| Request hangs | Missing `catchAsync` on controller | controller |
| Validation passes garbage | Schema removed from route | `*Routes.js` |
| `undefined` in SQL | Missing `mergeParams: true` | nested routes |
| Wrong language products | `X-Locale` not set | `axios.js` |
| Images 404 in prod | Local `/uploads` path on ephemeral disk | Cloudinary |
| Admin 403 | Role in token stale | re-login |
| Double fetch in dev | StrictMode | expected; use cancelled flag |

### Exercise

Simulate five bugs on your `learning` branch (from How to Use This Guide): wrong CORS origin, removed `cookieParser`, invalid JWT secret, broken migration, missing `VITE_API_URL`. Fix each using only the playbook above — no reading solution guides.

---

## Chapter 36: Deployment & Production Configuration

**Preserve and extend** the deployment knowledge from README — this chapter explains *why* each setting exists.

### The production topology

```
User browser
  → Vercel (static SPA, vercel.json rewrites)
  → Render (Node API, server.js → migrate → listen)
  → Neon (PostgreSQL, DATABASE_URL + SSL)
  → Cloudinary (images, never on Render disk)
```

### Frontend: Vercel

`frontend/vercel.json`:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

**Why?** SPA has one physical HTML file. Direct navigation to `/products/5` would 404 without rewriting all paths to `index.html` so React Router can take over. Vite dev server does this implicitly; production needs explicit config.

`VITE_API_URL` must be set **before** `npm run build` — Vite inlines env at build time. Rebuild after changing API URL.

### Backend: Render

- **Root directory** `backend` — monorepo layout.
- **`npm start`** → `node server.js` — runs migrations then listens.
- **`DATABASE_URL`** from Neon — single connection string; `DB_SSL=true` or provider-specific.
- **Ephemeral filesystem** — why Multer disk storage is not used for persistence; Cloudinary is required.

### Cross-domain cookies (the full checklist)

When frontend (`*.vercel.app`) ≠ backend (`*.onrender.com`):

```env
NODE_ENV=production
FRONTEND_URL=https://your-app.vercel.app   # exact origin, no trailing slash
COOKIE_SAME_SITE=none                       # cross-site cookie
# secure: true is automatic when NODE_ENV=production
```

Frontend:

```env
VITE_API_URL=https://your-api.onrender.com
```

Axios: `withCredentials: true` (already set).

Verify in production: login → Application tab → cookie with `Secure`, `SameSite=None` → authenticated API call succeeds.

### Database on Neon

Run once locally against Neon URL:

```bash
psql "$DATABASE_URL" -f backend/db/schema.sql
psql "$DATABASE_URL" -f backend/db/seed.sql   # optional demo data
```

Ongoing schema changes: push migration files; Render boot runs `runMigrations()`.

### Exercises

1. Read `vercel.json` and explain what happens when a user visits `/admin/products` directly.
2. List every env var needed for a cross-domain production deploy (minimum 8).
3. Why is `npm run migrate-images` run locally, not on Render? (Hint: reads local `uploads/` folder.)

---

## Chapter 37: Capstone Exercises

Complete these to prove mastery. Each spans multiple layers.

### Capstone 1: End-to-end feature — "Order notes"

1. Migration: add `customer_notes TEXT` to `orders`.
2. Backend: extend checkout schema + `userCheckout` to accept optional `notes`.
3. Frontend: textarea on Delivery step, include in checkout payload.
4. Display notes on OrderDetails and admin OrdersManagement.

### Capstone 2: Security audit

1. List every route without `protect` — confirm each is intentionally public.
2. Attempt IDOR: as user A, curl user B's order id.
3. Confirm 404/403 and explain which WHERE clause blocked you.

### Capstone 3: Performance pass

1. `EXPLAIN ANALYZE` the products search query with and without trigram index.
2. Add `loading="lazy"` anywhere images lack it.
3. Document one measureable improvement (payload size or query time).

### Capstone 4: i18n completion

1. Find hardcoded English strings (grep `"[A-Z]` in JSX).
2. Move five into locale files.
3. Add one Oromo product translation via admin + SQL verify.

### Capstone 5: Explain the architecture

Without opening the code, whiteboard from memory: boot sequence, middleware order, checkout transaction, provider tree, and login cookie flow. Then verify against Chapters 1–25.

---

# Appendices

## Appendix A: Local Setup

Quick reference — full detail in README.

### Requirements

Node.js 20+, PostgreSQL 15+, npm 9+.

### Steps

```bash
# Database
psql -U postgres -c "CREATE DATABASE gelana_db;"
psql -U postgres -d gelana_db -f backend/db/schema.sql
psql -U postgres -d gelana_db -f backend/db/seed.sql   # optional: demo users

# Env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit backend/.env: DB_PASSWORD, JWT_SECRET, CLOUDINARY_*

# Install & run
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Demo admin: `admin@gelana.com` / `password123`
- Demo customer: `john@example.com` / `password123`

### Seed data note

Seed creates categories, products, users, sample orders, and carts. Use it to exercise checkout without manual data entry.

---

## Appendix B: Reading-Order Checklist

Print this. Check boxes as you complete each chapter.

### Backend (Weeks 1–4)

- [ ] Ch 1–4: Boot, env, pool, app.js middleware order (can recite from memory)
- [ ] Ch 5–6: Trace one request through route/controller/service; explain catchAsync
- [ ] Ch 7–9: Add a Zod field; explain protect vs restrictTo
- [ ] Ch 10–13: Draw ER diagram; run EXPLAIN on a query; read json_agg order query
- [ ] Ch 14–20: Trace checkout transaction; upload an image; explain soft delete

### Frontend (Weeks 5–7)

- [ ] Ch 21–24: Explain SPA; draw route tree; explain provider order; trace axios interceptors
- [ ] Ch 25–29: Login flow on paper; cart server-sync; URL filters; checkout payload; wishlist diff
- [ ] Ch 30–32: Admin guard; add UI translation; explain getImageUrl

### Mastery (Week 8)

- [ ] Ch 33: Explain 5 packages in context
- [ ] Ch 34: Trace checkout from button to COMMIT without looking
- [ ] Ch 35: Fix a simulated CORS/cookie bug
- [ ] Ch 36: List production env vars
- [ ] Ch 37: Complete one capstone

### File reading order (first pass through the repo)

**Backend:**

1. `server.js` → `config/env.js` → `db/connection.js` → `app.js`
2. `utils/AppError.js`, `catchAsync.js`, `jwt.js`
3. `middleware/authMiddleware.js`, `errorMiddleware.js`, `validationMiddleware.js`
4. `routes/userRoutes.js` → `controllers/userController.js` → `services/userService.js` (template triplet)
5. `db/schema.sql` → `migrations/*` → `services/orderService.js` (hardest transaction)
6. Remaining routes/services by domain

**Frontend:**

1. `index.html` → `main.jsx` → `app/router.jsx` → `app/AppProviders.jsx`
2. `lib/axios.js`
3. `features/auth/*` (session pattern)
4. `features/cart/*` (server-sync pattern)
5. `features/products/Products.jsx` (URL state pattern)
6. `features/checkout/*` + `features/order/*`
7. `i18n/*`, `utils/getImageUrl.js`
8. `features/admin/*`

---

## Appendix C: Known Quirks & Dead Code

Items that confuse learners — not bugs unless noted.

| Item | Location | Notes |
|---|---|---|
| **`App.jsx` unused** | `frontend/src/app/App.jsx` | Legacy shell; router uses `Layout` directly. Safe to delete in a cleanup PR. |
| **`auth/updateProfile` reducer case** | `authReducer.js` | Never dispatched; updates use `auth/success`. |
| **`cart/addItem` reducer case** | `cartReducer.js` | Context uses `cart/init` after API reload instead. |
| **`googlethis` dependency** | `backend/package.json` | Not imported in `src/` — leftover; remove with `npm uninstall googlethis`. |
| **Two image helpers** | `getImageUrl.js`, `imageOptimization.js` | Nearly duplicate logic; consolidate when touching images. |
| **Checkout contact/payment** | `Checkout.jsx` | UI-only; not persisted to backend by design. |
| **Delivery method** | `Delivery.jsx` | Validated client-side; no DB column. |
| **Address on orders** | schema | Reference, not snapshot — editing address changes old order display (Chapter 10). |
| **JWT role staleness** | auth | Role change in DB until re-login (Chapter 9). |
| **StrictMode double effects** | dev only | `/auth/me` and product fetch run twice locally — use cancellation flags. |

When you find something that looks wrong, check this table before assuming it's a bug you must fix.

---

*You started this guide knowing what features exist. Finishing it, you should know why every file exists, how data flows from click to row and back, and where to put the next feature without fear.*

*Go build something on the `learning` branch. Break it on purpose. Trace it until it's boring. That's mastery.*

