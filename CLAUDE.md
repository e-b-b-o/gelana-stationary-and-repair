# Project Overview

Gelana Stationary & Repair is a full-stack, modern e-commerce platform for stationary products and tech repair bookings. The application aims to be production-ready and professional, serving both public customers (shopping, wishlists, cart, checkout, repair bookings) and admins (dashboard, order management, inventory management, user management). It is currently in a phase of finalizing production readiness, implementing a full admin dashboard, and modernizing the UI using shadcn/ui.

---

# Complete Tech Stack

## Frontend:
- **Framework:** React 19
- **Language:** JavaScript (ESModules) — no TypeScript
- **Styling system:** Tailwind CSS (v4, CSS-first config via `@theme` in `src/index.css`)
- **UI system:** shadcn/ui-style components in `src/components/ui/` (JSX), built on Radix UI primitives + class-variance-authority (cva) + `cn()` (clsx + tailwind-merge)
- **Icons:** lucide-react (canonical). `@heroicons/react` is still in package.json but has ZERO imports in src/ — removal awaits user approval; do not use heroicons in new/edited code.
- **Charts:** Recharts (admin dashboard)
- **State management:** React Context (AuthContext, BookingContext, OrderContext, CartContext, WishlistContext, AddressContext)
- **Routing:** React Router DOM (v7)
- **Path alias:** `@` → `./src` (configured in `vite.config.js` + `jsconfig.json`). Use `@/components/ui/...` and `@/lib/utils` imports.

## Backend:
- **Framework:** Express 5 (Node.js)
- **Language:** JavaScript (ESModules)
- **API architecture:** RESTful (Controllers, Services, Routes, Validation, Middleware)
- **Authentication system:** JWT (HttpOnly cookies), bcrypt
- **Validation system:** Zod
- **Error handling:** Centralized error middleware (`errorMiddleware.js`), `AppError` wrapper, and `catchAsync` wrappers.
- **Services:** Service-layer pattern separating business logic from HTTP controllers.
- **Security:** Helmet, Morgan, Express Rate Limit, CORS tightening.

## Database:
- **Database technology:** PostgreSQL (pg driver)
- **Schema organization:** Raw SQL schema (`schema.sql`) and seed files (`seed.sql`).
- **Migration/seeding approach:** Manual raw SQL scripts, self-maintaining DB timestamps using database triggers (`update_timestamp()` + `set_updated_at` triggers on products/users/bookings — added at the end of schema.sql; existing DBs need these run manually).

## Infrastructure:
- **Deployment tools:** TBD (but prepared for production environments).
- **Environment configuration:** `.env` and `.env.example` pattern.

---

# Complete Folder Structure

### Backend (`backend/`)
- `src/controllers/`: Handles HTTP request/response formatting. Should not contain business logic.
- `src/services/`: Core business logic and database queries (raw SQL using `pg` driver, incorporating robust SQL transactions where necessary).
- `src/routes/`: Express route definitions, connecting endpoints to controllers and applying middleware (like auth/admin restriction).
- `src/validation/`: Zod schemas for request payload validation.
- `src/middleware/`: Express middleware (e.g., error handler, authentication guards, rate limiters).
- `src/utils/`: Helper functions (e.g., `AppError.js`, `catchAsync.js`).
- `db/`: Database schema, seed data, and migration files.
- `uploads/`: Directory for uploaded images.

### Frontend (`frontend/`)
- `src/app/`: App-level configuration like providers (`AppProviders.jsx`) and routing (`router.jsx`). Provider order: Auth → Address → Cart → Wishlist → Order → Booking.
- `src/components/ui/`: **shadcn/ui-style primitives (JSX)** — the canonical UI library. See "UI Component Library" below.
- `src/features/`: Feature-based modules (admin, auth, booking, cart, checkout, products, order, user, wishlist). Contains components, local state, and API service wrappers.
- `src/ui/`: App-level shared components only (Layout, Navbar, Footer, MobileMenu, EmptyState, Pagination, Skeleton composites, Spinner, ScrollToTop, PageNotFound). The old primitives `Button.jsx`, `Input.jsx`, `Select.jsx`, `Modal.jsx` have been DELETED — use `src/components/ui/` for all primitives.
- `src/lib/`: Library configurations (`axios.js` with interceptors, `utils.js` with the `cn()` helper).
- `src/utils/`: `formatCurrency.js` (ETB, always 2 decimals — use this for ALL price display), `getImageUrl.js`, `Validator.js`.

---

# UI Component Library (`src/components/ui/`)

All new/edited frontend code must use these primitives (import via `@/components/ui/<name>`):

| Component | File | Notes |
|---|---|---|
| Button | `button.jsx` | cva variants: `default`, `outline`, `ghost`, `destructive`, `link`, `minimal`, `hero` (glass style for dark/hero backgrounds). Sizes: `xs, sm, default, lg, icon`. **Supports legacy `to` prop** → renders a NavLink styled as a button. Named export: `{ Button }`. |
| Input | `input.jsx` | Bare styled input. Label/error handled by `Field`. |
| Label | `label.jsx` | Radix Label. |
| Textarea | `textarea.jsx` | |
| Select | `select.jsx` | Radix Select composition: `Select, SelectTrigger, SelectValue, SelectContent, SelectItem, ...`. Controlled via `value` + `onValueChange`. |
| Dialog | `dialog.jsx` | Radix Dialog: `Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose`. Replaces `src/ui/Modal.jsx`. |
| DropdownMenu | `dropdown-menu.jsx` | Radix DropdownMenu. Used by UserDropdown. |
| Card | `card.jsx` | `Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter`. |
| Badge | `badge.jsx` | Variants: `default, secondary, outline, destructive, success, warning, info`. Used for all status pills. |
| Table | `table.jsx` | `Table, TableHeader, TableBody, TableRow, TableHead, TableCell` — for admin tables. |
| Skeleton | `skeleton.jsx` | Base primitive; composite skeletons live in `src/ui/Skeleton.jsx` and compose it. |
| Checkbox | `checkbox.jsx` | Styled **native** input (deliberately NOT Radix — avoids a new dependency). |
| Alert | `alert.jsx` | `Alert, AlertTitle, AlertDescription`. Variants: `default, destructive, warning, info, muted`. Replaces ad-hoc error banner divs. |
| ConfirmDialog | `confirm-dialog.jsx` | Dialog-based confirm (props: `open, onOpenChange, title, description, confirmLabel, cancelLabel, destructive, loading, onConfirm`). **Replaces all `window.confirm`/`alert()`** — never use those. |
| Field | `field.jsx` | Form field wrapper: `label` + child control + `error` text. Reproduces the old Input label/error API. |

**Design tokens** (`src/index.css` `@theme`, monochrome identity): `--color-primary #222`, `--color-primary-foreground #fff`, `--color-foreground #222`, `--color-card #fff`, `--color-secondary/accent #f4f4f5`, `--color-muted-foreground #666`, `--color-destructive #dc2626`, `--color-border/input #e5e7eb`, `--color-ring #222`, `--radius 0.75rem`.
- Use `text-muted-foreground` for secondary text, NEVER `text-muted` (`--color-muted` is now the background value `#f4f4f5` per shadcn convention — as a text color it would be nearly invisible).
- Dominant radius is `rounded-xl` for cards/containers, `rounded-md` for controls.
- Status enum casings: orders are lowercase (`pending, processing, shipped, delivered, cancelled`), bookings are lowercase (`pending, reviewed, in_progress, completed, cancelled`), user roles are UPPERCASE (`ADMIN`, `CUSTOMER`).
- `/auth/me` returns **snake_case** user fields (`first_name`, `last_name`, `created_at`); admin users list returns camelCase (`firstName`). Check the specific endpoint before reading fields.

---

# Architecture Documentation

## Frontend Flow
User interaction -> Feature Components -> React Context / local state -> Axios service wrappers -> Backend API

## Backend Flow
Routes (Auth/Admin guards) -> Validation Middleware (Zod) -> Controllers (thin) -> Services (Business Logic & SQL) -> PostgreSQL Database

## System Architecture Details
- **Authentication**: JWT is stored in HttpOnly, secure cookies (with `sameSite` configuration). The frontend sends `credentials: true`. This mitigates XSS attacks. `AuthContext` exposes `loading` (initial `/auth/me` check) — route guards (`ProtectedRoute`, `AdminRoute`) must wait on it before redirecting.
- **Data Flow**: Service pattern. Controllers are thin wrappers. Services execute SQL using the `pg` library.
- **Transactions**: Complex operations like checkout use SQL `BEGIN`/`COMMIT`/`ROLLBACK` transactions via a single `pool.connect()` client to ensure atomicity for stock deduction and cart clearing.
- **Checkout is a demo**: only `addressId` is sent to the backend; contact and card details are collected but never transmitted (the Payment step is explicitly labeled as demo). Currency is ETB everywhere; delivery pricing follows the cart rule ETB 50, free over ETB 500.
- **Orders payload** (`GET /orders`, per `getUserOrders`): `{ id, created_at, status, total_amount, address, city, postal_code, country, items: [{ product_id, name, image_url, quantity, price }] }`. There is **no** `GET /orders/:id` endpoint — `OrderDetails` finds the order in `OrderContext` with `String(o.id) === id`.
- **Design Patterns**: Feature-sliced design on the frontend. Soft deletion pattern used for products.

---

# Development Commands

## Frontend:
- `npm install` - Install dependencies
- `npm run dev` - Start development server (Vite)
- `npm run build` - Create production build
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Backend:
- `npm install` - Install dependencies
- `npm run dev` - Start development server with auto-reload (nodemon)
- `npm start` - Start production server

## Database:
- Run `backend/db/schema.sql` and `backend/db/seed.sql` against a Postgres instance to initialize/reset the database.

---

# Coding Rules and AI Rules

## Future AI agents must:
- Analyze existing code before modifying it.
- Follow existing architecture (e.g. feature-folder in frontend, service-layer in backend).
- **Use `src/components/ui/` primitives** for all UI work (Button, Input, Field, Select, Dialog, Badge, Alert, ConfirmDialog, etc.) and lucide-react for icons.
- Use `formatCurrency()` for every price display; never hand-roll `ETB x.toFixed(2)`.
- Use `ConfirmDialog` instead of `window.confirm`/`alert()`.
- Avoid unnecessary refactoring or over-engineering.
- Reuse existing components/services.
- Keep changes focused.
- Update documentation (`CLAUDE.md`, `PROJECT_STATUS.md`) after major changes.
- Ensure all database queries follow the existing project style using raw SQL with `pg`.
- **Do not commit without permission from the user.**
- **Do not add co-author when committing.**

## Future AI agents must NOT:
- Introduce new technologies or npm dependencies without approval.
- Use `@heroicons/react`, old `src/ui/Button|Input|Select|Modal`, or `text-muted` in new code.
- Duplicate existing functionality.
- Rewrite working systems.
- Change architecture without explanation.

---

# Current Project Status

## Completed:
✅ Features already implemented:
- Authentication flows (JWT HttpOnly cookies).
- Booking system (CRUD, admin management, status/notes).
- Server-side Shopping Cart & Wishlist (moved from localStorage to DB).
- Robust Checkout with SQL Transactions (demo payment, ETB, +251 defaults).
- User profile, address management, and order history (OrderDetails rewritten against real backend shape).
- Admin dashboard foundational APIs and UI (stats, users, products, orders, low stock, categories).
- Pagination, Search, Sorting, Filtering for products.
- Soft delete for products.
- Reviews system (purchase-verified).
- Security hardening (helmet, morgan, rate-limiting, CORS tightening).
- shadcn/ui migration COMPLETE (2026-07-16): tokens, `@` alias, full `src/components/ui/` library, ALL public-facing pages + app shell, and the ENTIRE admin section (AdminLayout, Dashboard, Products/Orders/Users/Categories/Bookings management, ProductFormModal, AdminSettings). Deprecated `src/ui/Button|Input|Select|Modal` deleted; `--color-muted` flipped to `#f4f4f5`; lint (0 errors) + build pass.

## In Progress:
🚧 Nothing — awaiting next feature. Pending user decision: remove `@heroicons/react` from package.json.

## Planned:
📌 Future improvements:
- Remove `@heroicons/react` from package.json (needs user approval; zero imports remain).
- Optional: code-split the ~995 kB production JS bundle (admin/recharts are candidates).
- Manual browser smoke test of the admin section (checklist in `PROJECT_STATUS.md`).

---

# Important Decisions

- **Decision:** Use JWT HttpOnly cookies instead of localStorage.
  - **Reason:** Security improvement against XSS attacks.
- **Decision:** Service Layer Architecture.
  - **Reason:** Business logic is separated from controllers to allow reusability and better isolation.
- **Decision:** Raw SQL with `pg` and SQL Transactions.
  - **Reason:** Chosen over ORM to maintain strict control over performance and queries. Critical features like Checkout use strict BEGIN/COMMIT flows on a single client to prevent orphaned orders or negative stock.
- **Decision:** Soft Deletion for Products.
  - **Reason:** To maintain order history while hiding inactive products. Deleting products breaks foreign keys on historical orders.
- **Decision:** Server-side Search & Pagination.
  - **Reason:** Filtering moved to backend using `ILIKE` and trigram indexes for performance, ensuring the client doesn't download the entire database.
- **Decision:** Purchase-verified reviews.
  - **Reason:** Users can only review products they actually purchased, enforced by backend unique constraints, to ensure legitimate feedback.
- **Decision:** Modal forms instead of separate admin pages.
  - **Reason:** Keeps the admin in context of the table they were looking at, matching how modern dashboards (Shopify, Linear) handle quick edits.
- **Decision:** Global Axios Interceptor.
  - **Reason:** Handles 401s universally by redirecting to `/login` and normalizes error objects payload format.
- **Decision:** Full shadcn/ui migration with a canonical `src/components/ui/` directory (JSX), zero new npm installs.
  - **Reason:** Radix packages, cva, tailwind-merge, and lucide-react were already installed but unused. AlertDialog is emulated with a Dialog-based `ConfirmDialog`; Checkbox is a styled native input — both avoid adding dependencies.
- **Decision:** Checkout stays a clearly-labeled demo (no payment gateway).
  - **Reason:** User decision during the 2026-07-15 polish phase. Card details are never sent; the UI says so explicitly.
- **Decision:** Dead UI removed rather than kept disabled ("Continue with Google", "Forgot Password?", "Remember me", "Use a promo code").
  - **Reason:** No fake features in production; re-add when actually implemented.

---

# Maintenance Rules

After creating these files, follow these rules for every future task:

## When completing a major feature:
**Update:**
1. `CLAUDE.md` if:
  - Architecture changes
  - New technologies are added
  - New folders are created
  - New conventions are introduced
  - Important workflows change
2. `PROJECT_STATUS.md` always:
  - Add Date, What was changed, Why it was changed, and Important files modified.

Documentation maintenance is part of every major task. Do not wait until the end of the project.
