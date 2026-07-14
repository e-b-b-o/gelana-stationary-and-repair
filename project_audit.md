# Project Audit — Booking Feature Implementation

> **Conversation ID:** be06ae7d-a5bc-4051-a829-ba7883fb87d6  
> **Date:** 2026-07-06  
> **Scope:** Complete implementation of the Booking feature, backend to frontend.

---

## Table of Contents

1. [What Was Wrong Before](#1-what-was-wrong-before)
2. [Database Changes](#2-database-changes)
3. [Backend Changes](#3-backend-changes)
4. [Frontend Changes](#4-frontend-changes)
5. [API Reference](#5-api-reference)
6. [Design Decisions](#6-design-decisions)
7. [Implementation Order](#7-implementation-order)

---

## 1. What Was Wrong Before

### Backend Issues

| File                   | Problem                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `bookingService.js`    | Had `import { useEffect } from "react"` — a React hook imported into a Node.js backend file (would crash the server) |
| `bookingService.js`    | `getUserBooking` used `RETURNING` inside a `SELECT` — that's only valid in `INSERT/UPDATE/DELETE`                    |
| `bookingService.js`    | `updateUserBooking` targeted `booking` (singular) not `bookings` (the actual table name)                             |
| `bookingService.js`    | `updateUserBooking` had a missing comma between `preffered_date` and `status` assignments                            |
| `bookingService.js`    | `deleteUserBooking` used `DELETE bookings` instead of `DELETE FROM bookings`                                         |
| `bookingService.js`    | `deleteUserBooking` didn't pass `[id, user_id]` as query parameters                                                  |
| `bookingService.js`    | Column was named `preffered_date` (typo) — inconsistent and confusing                                                |
| `bookingController.js` | `getBooking` passed `req.body` instead of `req.params.id`                                                            |
| `bookingController.js` | `createBooking` didn't pass `req.body` to the service                                                                |
| `bookingController.js` | `updateBooking` had no ownership or admin enforcement                                                                |
| `bookingController.js` | No admin-specific handlers existed                                                                                   |
| `bookingRoutes.js`     | Only had `router.use(protect)` — no routes were defined at all                                                       |
| `bookingRoutes.js`     | Not registered in `app.js`                                                                                           |
| `booking.schema.js`    | Didn't exist                                                                                                         |

### Frontend Issues

| File                    | Problem                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `BookingForm.jsx`       | Saved bookings to `localStorage` — no API call at all                                 |
| `BookingForm.jsx`       | Collected `fullname` and `phone` fields — the backend doesn't store these per-booking |
| `BookingForm.jsx`       | Used field names (`laptopBrand`, `description`) that don't match the backend schema   |
| No `bookingService.js`  | No frontend API service existed                                                       |
| No `BookingContext.jsx` | No state management for bookings                                                      |
| No `MyBookings.jsx`     | No page for users to view their bookings                                              |
| No admin page           | No admin interface for bookings                                                       |

### Schema Issues

| File         | Problem                                                           |
| ------------ | ----------------------------------------------------------------- |
| `schema.sql` | `ON CASCADE DELETE` — wrong syntax, should be `ON DELETE CASCADE` |
| `schema.sql` | Column spelled `preffered_date` (double-f typo)                   |
| `schema.sql` | Missing semicolon after the `CREATE TABLE bookings` statement     |
| `schema.sql` | Missing performance indexes for `bookings` table                  |

---

## 2. Database Changes

### File: `backend/db/schema.sql`

**What changed:**

```sql
-- BEFORE (broken):
CREATE TABLE bookings (
    user_id INTEGER NOT NULL REFERENCES users(id) ON CASCADE DELETE,  -- wrong syntax
    preffered_date DATE NOT NULL,                                       -- typo
    ...
)   -- missing semicolon

-- AFTER (correct):
CREATE TABLE bookings (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- fixed
    preferred_date DATE NOT NULL,                                       -- fixed typo
    ...
);  -- added semicolon
```

**Indexes added:**

```sql
CREATE INDEX idx_bookings_user   ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
```

**Why indexes?** The admin filters by `status`. Users query by `user_id`. Both columns need indexes for fast lookups.

**Final `bookings` table structure:**

| Column                | Type               | Notes                             |
| --------------------- | ------------------ | --------------------------------- |
| `id`                  | SERIAL PK          | Auto-incrementing                 |
| `user_id`             | INTEGER FK → users | Cascades on delete                |
| `device_type`         | VARCHAR(50)        | e.g. "Laptop", "Tablet"           |
| `device_brand`        | VARCHAR(100)       | e.g. "Dell", "Apple"              |
| `device_model`        | VARCHAR(100)       | Optional                          |
| `service_type`        | VARCHAR(100)       | One of 7 valid types              |
| `problem_description` | TEXT               | Min 10 chars                      |
| `preferred_date`      | DATE               | User's preferred appointment date |
| `status`              | VARCHAR(20)        | DEFAULT 'pending'                 |
| `admin_notes`         | TEXT               | Nullable, only admins write       |
| `created_at`          | TIMESTAMP          | AUTO                              |
| `updated_at`          | TIMESTAMP          | AUTO                              |

> **Migration note:** If you have an existing `bookings` table with the old column name, run:
>
> ```sql
> ALTER TABLE bookings RENAME COLUMN preffered_date TO preferred_date;
> ```

---

## 3. Backend Changes

### 3.1 `backend/src/validation/booking.schema.js` _(NEW)_

Validates request bodies using the project's existing Zod pattern.

```js
// User creates a booking:
createBookingSchema = {
  deviceType, // string, 2–50 chars
  deviceBrand, // string, 2–100 chars
  deviceModel, // string, optional
  serviceType, // enum of 7 valid service types
  problemDescription, // string, min 10 chars
  preferredDate, // ISO date string
};

// Admin updates a booking (both optional — PATCH semantics):
adminUpdateBookingSchema = {
  status, // enum: pending | reviewed | in_progress | completed | cancelled
  adminNotes, // string, max 2000 chars
};
```

---

### 3.2 `backend/src/services/bookingService.js` _(REWRITTEN)_

All SQL queries. Fixed every bug and added admin functions.

| Function                           | Who   | What                                                 |
| ---------------------------------- | ----- | ---------------------------------------------------- |
| `getUserBookings(user_id)`         | user  | All own bookings, newest first                       |
| `getUserBooking(user_id, id)`      | user  | Single booking, enforces ownership, 404 if not found |
| `createUserBooking(user_id, data)` | user  | Inserts new booking, returns it                      |
| `deleteUserBooking(user_id, id)`   | user  | Deletes only if pending, enforces ownership          |
| `getAllBookings(status)`           | admin | All bookings + user info, optional status filter     |
| `adminUpdateBooking(id, data)`     | admin | PATCH status/notes using COALESCE                    |

All SELECT queries use camelCase column aliases (`AS "deviceType"`) so the frontend receives consistent keys.

---

### 3.3 `backend/src/controllers/bookingController.js` _(REWRITTEN)_

Thin handlers that delegate to the service and format the response.

| Export              | Route            | Auth  |
| ------------------- | ---------------- | ----- |
| `getBookings`       | GET /            | user  |
| `getBooking`        | GET /:id         | user  |
| `createBooking`     | POST /           | user  |
| `deleteBooking`     | DELETE /:id      | user  |
| `adminGetBookings`  | GET /admin       | admin |
| `adminPatchBooking` | PATCH /admin/:id | admin |

---

### 3.4 `backend/src/routes/bookingRoutes.js` _(REWRITTEN)_

```
router.use(protect)              ← all routes require login

GET  /admin          → adminGetBookings   + restrictTo("ADMIN")
PATCH /admin/:id     → adminPatchBooking  + restrictTo("ADMIN") + Zod validation

GET  /               → getBookings
POST /               → createBooking      + Zod validation
GET  /:id            → getBooking
DELETE /:id          → deleteBooking
```

**Why `/admin` before `/:id`?** Express matches in order — static paths must come before dynamic ones, otherwise `"admin"` would be captured as an ID.

---

### 3.5 `backend/src/app.js` _(MODIFIED)_

```js
import bookingRoutes from "./routes/bookingRoutes.js";
app.use("/api/bookings", bookingRoutes);
```

---

## 4. Frontend Changes

### 4.1 `frontend/src/features/booking/bookingService.js` _(NEW)_

Axios wrapper following `orderService.js` pattern.

```js
bookingService.createBooking(data)           → POST   /api/bookings
bookingService.getBookings()                 → GET    /api/bookings
bookingService.getBooking(id)                → GET    /api/bookings/:id
bookingService.deleteBooking(id)             → DELETE /api/bookings/:id
bookingService.adminGetBookings(status)      → GET    /api/bookings/admin?status=...
bookingService.adminUpdateBooking(id, data)  → PATCH  /api/bookings/admin/:id
```

---

### 4.2 `frontend/src/features/booking/BookingContext.jsx` _(NEW)_

State management following `OrderContext.jsx`. Fetches bookings on mount, re-fetches when user changes (login/logout).

Exposes: `bookings`, `isLoading`, `error`, `createBooking`, `deleteBooking`, `fetchBookings`.

---

### 4.3 `frontend/src/features/booking/BookingForm.jsx` _(REWRITTEN)_

**Removed:**

- `fullname` and `phone` fields (not stored per-booking)
- All `localStorage` logic
- `crypto.randomUUID()` fake ID generation

**Added:**

- `deviceType` dropdown
- Correct field names: `deviceType`, `deviceBrand`, `deviceModel`, `serviceType`, `preferredDate`, `problemDescription`
- Real API call via `useBooking().createBooking()`
- Server error display
- Success screen shows data returned by the API

---

### 4.4 `frontend/src/features/booking/MyBookings.jsx` _(NEW)_

Protected page at `/my-bookings`. Shows all user bookings.

Each card displays:

- Booking reference (BKG-0001)
- Status badge (color-coded)
- Device brand, model, type
- Service type
- Preferred date
- Submission date
- Admin notes in a blue callout (if present)
- Cancel button for pending bookings only

---

### 4.5 `frontend/src/features/admin/bookings/BookingsManagement.jsx` _(NEW)_

Admin panel at `/admin/bookings`.

- Status filter dropdown (triggers re-fetch)
- Card-based layout (not table — bookings have too much content)
- Each card: customer name, email, device info, service, preferred date, problem description
- Inline Edit button → status dropdown + admin notes textarea
- Save/Cancel with loading state
- Local state updated on successful save (no full refetch)

---

### 4.6 `frontend/src/app/AppProviders.jsx` _(MODIFIED)_

Added `<BookingProvider>` to the provider tree.

---

### 4.7 `frontend/src/app/router.jsx` _(MODIFIED)_

```jsx
// New user route (protected):
{ path: "my-bookings", element: <ProtectedRoute><MyBookings /></ProtectedRoute> }

// Booking form is now protected (was open to all):
{ path: "booking", element: <ProtectedRoute><Booking /></ProtectedRoute> }

// Admin route (inside /admin, already protected by AdminRoute):
{ path: "bookings", element: <BookingsManagement /> }
```

---

### 4.8 `frontend/src/features/admin/AdminLayout.jsx` _(MODIFIED)_

Added to sidebar:

```jsx
{ name: "Bookings", to: "/admin/bookings", icon: WrenchScrewdriverIcon }
```

---

## 5. API Reference

All endpoints under `/api/bookings`. All require `jwt` cookie (set on login).

### User Endpoints

| Method | Path                | Description                      |
| ------ | ------------------- | -------------------------------- |
| GET    | `/api/bookings`     | Get all own bookings             |
| GET    | `/api/bookings/:id` | Get single booking (must own it) |
| POST   | `/api/bookings`     | Create a booking                 |
| DELETE | `/api/bookings/:id` | Cancel pending booking           |

#### POST /api/bookings — Request Body

```json
{
  "deviceType": "Laptop",
  "deviceBrand": "Dell",
  "deviceModel": "Inspiron 15",
  "serviceType": "Hardware Repair",
  "problemDescription": "Screen flickering after I dropped it",
  "preferredDate": "2026-07-10"
}
```

#### GET /api/bookings — Response

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "deviceType": "Laptop",
      "deviceBrand": "Dell",
      "deviceModel": "Inspiron 15",
      "serviceType": "Hardware Repair",
      "problemDescription": "Screen flickering after I dropped it",
      "preferredDate": "2026-07-10",
      "status": "pending",
      "adminNotes": null,
      "createdAt": "2026-07-06T12:00:00.000Z"
    }
  ]
}
```

### Admin Endpoints

| Method | Path                                 | Description                      |
| ------ | ------------------------------------ | -------------------------------- |
| GET    | `/api/bookings/admin`                | Get all bookings + customer info |
| GET    | `/api/bookings/admin?status=pending` | Filter by status                 |
| PATCH  | `/api/bookings/admin/:id`            | Update status and/or notes       |

#### PATCH /api/bookings/admin/:id — Request Body

```json
{
  "status": "in_progress",
  "adminNotes": "Received. Diagnosing tomorrow."
}
```

Both fields are optional. Omitting a field keeps the existing value.

**Valid statuses:** `pending` · `reviewed` · `in_progress` · `completed` · `cancelled`

---

## 6. Design Decisions

**No user edit endpoint** — Users cannot modify a booking after submission. The device is expected by the technician. If they need changes, they cancel (if pending) and re-book.

**COALESCE in adminUpdateBooking** — Allows true PATCH semantics. Admin can update just the status, just the notes, or both.

**Separate admin routes** — `restrictTo("ADMIN")` applied at route level. Controllers don't need role checks. Intent is explicit from reading the routes file.

**Admin uses direct fetch, not BookingContext** — Admin sees all users' bookings. Using the user-scoped context would be wrong semantically.

**Booking form is now ProtectedRoute** — The form calls an authenticated endpoint. Unauthenticated users hitting the form would get a `401` with no explanation. Better to redirect to login.

**Card layout for admin bookings, not table** — Bookings contain problem descriptions and admin notes. Tables force truncation. Cards let all information render naturally.

---

## 7. Implementation Order

1. Read every relevant file to understand the existing architecture
2. Fixed `schema.sql` — database must be correct first
3. Created `booking.schema.js` — validation schemas
4. Rewrote `bookingService.js` — fixed all SQL bugs, added admin functions
5. Rewrote `bookingController.js` — fixed all parameter bugs, added admin handlers
6. Rewrote `bookingRoutes.js` — complete route definitions with middleware
7. Registered routes in `app.js`
8. Created `bookingService.js` (frontend) — API client
9. Created `BookingContext.jsx` — state management
10. Rewrote `BookingForm.jsx` — real API, correct fields, no localStorage
11. Created `MyBookings.jsx` — user bookings page
12. Created `BookingsManagement.jsx` — admin panel
13. Updated `AdminLayout.jsx` — added Bookings nav link
14. Updated `AppProviders.jsx` — added BookingProvider
15. Updated `router.jsx` — new routes, protected booking form

---

# Addendum — Follow-up Corrections & Production Polish

> **Date:** 2026-07-07
> **Scope:** Audit of the already-implemented Booking feature, fixing the remaining
> real defects and polishing it to production quality. No unrelated features touched.

When I picked the feature up it was **already ~90% complete** — the backend CRUD,
ownership enforcement, admin routes, Zod validation, and both frontend pages all
existed and were well-built. Rather than rewrite working code, I audited the whole
feature end-to-end and fixed only what was genuinely wrong or missing. Below is every
change I made this round, in the order I made it, and why.

## A. What I found still broken

| #   | Severity           | Location                                        | Problem                                                                                                                                                                                                                                                                 |
| --- | ------------------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Critical**       | `backend/db/schema.sql`                         | Last line `CREATE INDEX idx_bookings_userON bookings(user_id);` had **no space** between the index name and `ON` (invalid SQL) **and** was a duplicate of `idx_bookings_user`. Running the schema against a fresh DB would error out.                                   |
| 2   | **Functional gap** | `frontend/src/features/auth/UserDropdown.jsx`   | The "Bookings" menu item linked to `/booking` (the _create_ form). There was **no navigation anywhere** to the `/my-bookings` list page, so the professional bookings page (Requirement #5) was only reachable in the split second after creating a booking.            |
| 3   | Polish             | `frontend/src/features/booking/BookingForm.jsx` | The success screen rendered `createdBooking.preferredDate` **raw** — a Postgres `DATE` comes back as an ISO timestamp string, so the user saw `2026-07-09T00:00:00.000Z` instead of a friendly date. `MyBookings.jsx` already formatted it; the success screen did not. |
| 4   | Hardening          | `backend/src/validation/booking.schema.js`      | `adminUpdateBookingSchema` had both fields optional with no guard, so `PATCH /admin/:id` with an empty `{}` body was accepted as a valid no-op.                                                                                                                         |
| 5   | Testability        | `backend/db/seed.sql`                           | No bookings were seeded, so a freshly seeded database showed empty admin/user booking pages — nothing to verify against.                                                                                                                                                |

## B. Changes made (in order)

### 1. `backend/db/schema.sql` — removed the broken index

Deleted the malformed duplicate line. The two intended booking indexes remain:

```sql
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
```

**Why:** `idx_bookings_user` already covers the `user_id` lookups used by every user
query; `idx_bookings_status` covers the admin `?status=` filter. The third line was
both a syntax error and redundant.

### 2. `frontend/src/features/auth/UserDropdown.jsx` — real link to My Bookings

Changed the dropdown entry from `to="/booking"` / label "Bookings" to
`to="/my-bookings"` / label **"My Bookings"**.
**Why:** This is the only always-visible place a signed-in user can reach their
booking history. The _create_ form is still reachable from the navbar ("Booking"),
the home hero/CTA buttons, and the "+ New Booking" button on the My Bookings page
itself — so no entry point was lost.

### 3. `frontend/src/features/booking/BookingForm.jsx` — format the confirmation date

```jsx
{
  new Date(createdBooking.preferredDate).toLocaleDateString();
}
```

**Why:** Consistency with `MyBookings.jsx` and the admin panel, which already use
`toLocaleDateString()`. The user now sees a locale-friendly date on the confirmation.

### 4. `backend/src/validation/booking.schema.js` — reject empty admin patches

Wrapped `adminUpdateBookingSchema` in a `.refine()` that requires at least one of
`status` or `adminNotes`:

```js
.refine((data) => data.status !== undefined || data.adminNotes !== undefined, {
  message: "Provide a status or admin notes to update",
});
```

**Why:** A PATCH that changes nothing is a client mistake; failing fast with a clear
400 message is more correct than silently returning the unchanged row. The admin UI
always sends both fields, so this never affects the real UI flow.

### 5. `backend/db/seed.sql` — seed sample bookings

- Added `bookings` to the leading `TRUNCATE ... RESTART IDENTITY CASCADE` so re-seeding
  stays idempotent.
- Inserted **four** bookings across customers John (id 2) and Jane (id 3) covering
  every meaningful state: `pending` (no notes), `reviewed`, `in_progress`, and
  `completed` — three of them carrying realistic admin notes. Dates use
  `CURRENT_DATE ± INTERVAL` so they stay relevant whenever the seed is run.

**Why:** Gives immediate, realistic data to exercise the user list page, the admin
list, the status filter, and the admin-notes read/write flow.

## C. What I deliberately did **not** change (and why)

- **`Dashboard.jsx` overview stats** remain on `adminMockData`. Requirement #6
  ("integrate bookings into the admin dashboard: view all, filter, change status,
  edit notes") is fully satisfied by the dedicated **Bookings** section already wired
  into the admin sidebar and router (`/admin/bookings`). Splicing one real data fetch
  into an otherwise entirely mock-driven overview card would mix real and fake data
  inconsistently and touch an unrelated, mock-based feature — so I left it, per the
  "don't over-engineer / don't modify unrelated features" instruction.
- **User cancellation stays a hard `DELETE`** (only for `pending` bookings) rather
  than a soft status change to `cancelled`. The requirement says _only admins may
  change booking status_; letting a user flip their own booking to `cancelled` would
  violate that, whereas deleting their own not-yet-processed request does not. The
  `cancelled` status therefore remains an admin-only outcome (e.g. rejecting a
  reviewed booking), which keeps the status rule intact.

## D. Verification performed

- `node --check` on all four backend booking files → parse clean.
- `eslint` on the two changed frontend files (`UserDropdown.jsx`, `BookingForm.jsx`)
  → no warnings or errors.
- Manually traced the SQL: schema indexes valid, seed `INSERT` column list matches the
  `bookings` table, `CURRENT_DATE + INTERVAL` is valid Postgres.

## E. Net files touched this round

| File                                            | Change                                         |
| ----------------------------------------------- | ---------------------------------------------- |
| `backend/db/schema.sql`                         | Removed malformed duplicate booking index      |
| `backend/db/seed.sql`                           | Added `bookings` to TRUNCATE + 4 seed bookings |
| `backend/src/validation/booking.schema.js`      | Admin update requires ≥1 field                 |
| `frontend/src/features/auth/UserDropdown.jsx`   | Link → `/my-bookings` ("My Bookings")          |
| `frontend/src/features/booking/BookingForm.jsx` | Format confirmation `preferredDate`            |

No API contract changed — endpoints, request bodies, and response shapes documented in
sections 3–5 above remain accurate.
