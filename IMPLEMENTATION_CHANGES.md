# Implementation Changes

This document tracks every change made while implementing the Project Enhancement instructions (INSTRUCTION.md), in the order the work was done. The plan follows the INSTRUCTION.md phase order: **Phase 2** (production readiness via ROADMAP_PART2.md Steps 7–12) → **Phase 3** (admin dashboard) → **Phase 4** (shadcn/ui redesign).

---

## Step 7 — Admin Dashboard APIs (ROADMAP_PART2)

**Goal:** Replace `adminMockData.js` with real backend endpoints so every admin page shows live data.

### New Endpoints

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/api/admin/stats` | ADMIN | Dashboard overview metrics |
| GET | `/api/admin/stats/revenue` | ADMIN | Monthly revenue (last 6 months) for the chart |
| GET | `/api/admin/users?page=` | ADMIN | Paginated user list with order counts |
| PATCH | `/api/admin/users/:id/status` | ADMIN | Activate/deactivate a user account |
| GET | `/api/orders/admin?status=` | ADMIN | All orders with customer info, optional status filter |
| PATCH | `/api/orders/admin/:id/status` | ADMIN | Update an order's status |

### API Request/Response Examples

**GET `/api/admin/stats`** →
```json
{ "status": "success", "data": { "totalRevenue": 1648.98, "totalOrders": 2, "totalCustomers": 2, "totalProducts": 20, "activeProducts": 20, "outOfStock": 0 } }
```

**GET `/api/admin/stats/revenue`** →
```json
{ "status": "success", "data": [{ "name": "Jul", "revenue": 1648.98 }] }
```

**GET `/api/admin/users?page=1`** →
```json
{ "status": "success", "data": { "users": [{ "id": 2, "firstName": "John", "lastName": "Doe", "email": "john@example.com", "role": "CUSTOMER", "isActive": true, "createdAt": "...", "orderCount": 1 }], "total": 3, "page": 1, "totalPages": 1 } }
```

**PATCH `/api/admin/users/3/status`** with `{ "isActive": false }` →
```json
{ "status": "success", "data": { "id": 3, "firstName": "Jane", "lastName": "Smith", "email": "jane@example.com", "role": "CUSTOMER", "isActive": false } }
```

**GET `/api/orders/admin`** →
```json
{ "status": "success", "data": [{ "id": 1, "createdAt": "...", "status": "delivered", "totalAmount": "148.99", "firstName": "John", "lastName": "Doe", "email": "john@example.com", "itemCount": 3 }] }
```

**PATCH `/api/orders/admin/2/status`** with `{ "status": "processing" }` →
```json
{ "status": "success", "data": { "id": 2, "status": "processing" } }
```

**GET `/api/categories`** (existing endpoint, now includes counts) →
```json
[{ "id": 2, "name": "Accessories", "created_at": "...", "item_count": 5 }]
```

### Backend Files

**`backend/src/services/adminService.js` (NEW)**
- `getDashboardStats()` — single aggregate query (subselect counts) for revenue, orders, customers, products, active products, out-of-stock. Counts/sums are cast with `Number()` because `pg` returns `COUNT`/`SUM` as strings and the frontend's `formatCurrency` requires a real number.
- `getRevenueByMonth()` — revenue grouped by `DATE_TRUNC('month', created_at)` over the last 6 months. Grouping by the truncated date (not just the month name) keeps ordering correct across year boundaries.
- `getAllUsers(page, limit)` — paginated users with a per-user `orderCount` subquery; returns `{ users, total, page, totalPages }`.
- `updateUserStatus(user_id, is_active)` — activate/deactivate with 404 via `AppError` if the user doesn't exist.

**`backend/src/controllers/adminController.js` (NEW)** — thin `catchAsync` controllers returning the project's standard `{ status: "success", data }` envelope (same as the booking feature).

**`backend/src/routes/adminRoutes.js` (NEW)** — `router.use(protect, restrictTo("ADMIN"))` guards every admin route in one place, same pattern as `bookingRoutes.js`.

**`backend/src/validation/admin.schema.js` (NEW)** — `updateUserStatusSchema` (zod): `isActive` must be a boolean.

**`backend/src/app.js`** — registered `app.use("/api/admin", adminRoutes)`.

**`backend/src/services/orderService.js`**
- Added `getAllOrders(status)` — all orders joined with users, `SUM(oi.quantity)::int AS "itemCount"`, optional status filter using the same parameterized-conditions pattern as `bookingService.getAllBookings`.
- Added `updateOrderStatus(order_id, status)` — 404 via `AppError` when the order doesn't exist.

**`backend/src/controllers/orderController.js`** — added `adminGetOrders` and `adminUpdateOrderStatus`.

**`backend/src/routes/orderRoutes.js`** — added `GET /admin` and `PATCH /admin/:id/status`, both behind `protect + restrictTo("ADMIN")`; status body validated with `updateOrderStatusSchema`.

**`backend/src/validation/order.schema.js`** — added `updateOrderStatusSchema` with the order status set: `pending`, `processing`, `shipped`, `delivered`, `cancelled`.

**Design decision — order statuses:** the `orders.order_status` column had no defined value set (mock UI used "Delivered/Processing/Pending"). Standardized on the five lowercase statuses above; `delivered` matters later because Step 10 (reviews) only allows reviews on delivered orders.

**Design decision — where admin order routes live:** in `orderRoutes.js` (as `/api/orders/admin`), not `adminRoutes.js`, matching the roadmap's note and the booking feature's precedent (`/api/bookings/admin`). Order logic stays in the orders module.

**`backend/src/services/categoriesService.js`** — `getAllCategories()` now LEFT JOINs products to return `item_count` per category. Additive change: existing consumers still get `id`/`name`; the admin Categories page needs the count.

### Frontend Files

**`frontend/src/features/admin/adminService.js` (NEW)** — API client for stats/revenue/users/user-status, same object style as `bookingService.js`.

**`frontend/src/features/order/orderService.js`** — added `adminGetOrders(status)` and `adminUpdateOrderStatus(id, status)`.

**`frontend/src/features/admin/dashboard/Dashboard.jsx`** — replaced mock import with `useEffect` + `Promise.all([getStats(), getRevenue()])`; added loading spinner, error state, empty-chart state, and an out-of-stock alert banner. Chart/stat card UI unchanged.

**`frontend/src/features/admin/products/ProductsManagement.jsx`** — now fetches real products via the existing `productService.getProducts()`. Status badge derives from real fields: `stock === 0` → "Out of Stock", else `is_active` → "Active"/"Inactive". `price`/`rating` cast with `Number()` (pg returns DECIMAL as string). Search stays client-side until Step 8 makes it server-side.

**`frontend/src/features/admin/orders/OrdersManagement.jsx`** — real orders with status filter dropdown (server-side via `?status=`), inline status `<select>` per row that PATCHes and updates local state. Loading/error/empty states follow the BookingsManagement pattern.

**`frontend/src/features/admin/users/UsersManagement.jsx`** — real users with order counts, active/inactive badge, activate/deactivate action button, client-side name/email search, and Previous/Next pagination driven by the API's `totalPages`.

**`frontend/src/features/admin/categories/CategoriesManagement.jsx`** — fetches `/api/categories` and shows real `item_count`. Loading/error/empty states added.

**`frontend/src/features/admin/bookings/BookingsManagement.jsx`** — moved `fetchBookings` inside the `useEffect` (fixes the `react-hooks/set-state-in-effect` lint error and the stale-closure warning; behavior unchanged).

**`frontend/src/data/adminMockData.js` (DELETED)** — no importers remain; every admin page reads live data.

### Verification

- `node --check` passed on all modified backend files; `vite build` and `eslint` (0 errors) on the frontend.
- Exercised end-to-end against the running server + Postgres (seeded data):
  - Admin login → stats, revenue, users, orders, categories all return live data.
  - `PATCH /api/admin/users/3/status` toggles and returns the updated user (then reverted).
  - `PATCH /api/orders/admin/2/status` updates status; invalid status rejected by zod with a 400 listing valid options (then reverted).
  - CUSTOMER token on admin endpoints → **403**; anonymous → **401**.

---

## Step 8 — Pagination, Search, Sorting, and Filtering (ROADMAP_PART2)

**Goal:** Move product listing from "return everything, filter in the browser" to server-side SQL pagination/search/sort/filter.

### API Change (breaking, all consumers updated)

**`GET /api/products`** now accepts `?page=&limit=&search=&category=&sort=&order=` and returns an envelope instead of a raw array:

```json
{
  "products": [ { "id": 1, "name": "MacBook Pro 16\"", "price": "1499.99", "stock": 5, "image": "...", "is_active": true, "rating": "4.8", "category_id": 1, "category": "Laptops" } ],
  "total": 20,
  "page": 1,
  "totalPages": 2
}
```

- `page` (default 1), `limit` (default 12, capped at 50 to prevent abuse)
- `search` — case-insensitive `ILIKE '%term%'` on the product name
- `category` — exact category name (`all` = no filter)
- `sort` — one of `price | name | rating | newest` (anything else falls back to `newest`)
- `order` — `ASC` or `DESC` (defaults to `DESC`)
- **Public endpoint only returns `is_active = true` products.**

**`GET /api/products/admin` (NEW, ADMIN)** — same params/shape but includes inactive products, for the admin products table.

### Backend Files

**`backend/src/services/productService.js`** — `getAllProducts()` rewritten:
- Parameterized `WHERE` conditions built incrementally (same pattern as `bookingService.getAllBookings`).
- **Sort whitelist** (`SORT_MAP`): user input is never interpolated into SQL — an unknown/malicious `sort` value falls back to `p.created_at`. Verified: `?sort=price;DROP TABLE products` is harmless.
- Secondary `ORDER BY ... , p.id` keeps pagination stable when many rows share the same sort value.
- Data + count queries run in `Promise.all`; returns `{ products, total, page, totalPages }`.
- `includeInactive` flag (service-level) separates the public and admin views.

**`backend/src/controllers/productController.js`** — `getProducts` parses/clamps query params (`page ≥ 1`, `1 ≤ limit ≤ 50`); new `adminGetProducts` sets `includeInactive: true`.

**`backend/src/routes/productRoutes.js`** — added `GET /admin` behind `protect + restrictTo("ADMIN")`, registered before `/:id` to avoid the route conflict.

**`backend/db/schema.sql`** — added `pg_trgm` extension + `idx_products_name` (btree) + `idx_products_name_trgm` (GIN trigram, what actually accelerates `ILIKE '%term%'`). Also applied directly to the running database.

### Frontend Files

**`frontend/src/features/products/productService.js`** — `getProducts(params)` passes query params and returns the new envelope; added `adminGetProducts(params)`.

**`frontend/src/ui/Pagination.jsx` (NEW)** — reusable pagination with prev/next arrows and a windowed page list (`1 … 4 5 6 … 12`) so 100 pages don't render 100 buttons. Controlled via `onPageChange` so it works both with URL params (shop) and local state (admin).

**`frontend/src/features/products/Products.jsx`** — all filtering moved to the server:
- Reads `q`, `category`, `sort`, `page` from the URL and passes them to the API (URL-driven state means results are shareable/bookmarkable).
- 400 ms debounce on typed searches so each keystroke doesn't fire a request; `cancelled` flag prevents out-of-order responses from clobbering state.
- Removed the old client-side `.filter(...)` and the artificial 400 ms fake-loading timer.
- Shows "Showing X of Y products", error state, and the pagination control (scrolls to top on page change).

**`frontend/src/features/products/ProductFilters.jsx`** — categories are now fetched from `/api/categories` instead of the hardcoded `stationery`/`laptop` options that didn't match the database (`Laptops`, `Accessories`, `Stationary`, `Repairs`). Added a sort dropdown (Newest / Price / Name / Top Rated). Every filter change deletes the `page` param so you restart from page 1 — otherwise filtering while on page 3 could show an empty page.

**`frontend/src/features/products/FeaturedProducts.jsx`** — now requests exactly 4 products (`limit: 4, sort: "rating"`) instead of fetching all and slicing; removed the dead `data/products` import; section hides itself if the API fails.

**`frontend/src/features/products/ProductDetails.jsx`** — related products now fetched with `category + limit: 5` server-side instead of downloading the entire catalog and filtering in the browser.

**`frontend/src/features/admin/products/ProductsManagement.jsx`** — switched to `adminGetProducts` (sees inactive products), server-side debounced search, and the shared `Pagination` component.

**`frontend/src/data/products.js` (DELETED)** — the old static mock catalog had no importers left.

### Verification

- Lint (0 errors) + `vite build` pass; `node --check` on backend files.
- Live tests against seeded DB (20 products):
  - Page 1 → 12 items, `totalPages: 2`; page 2 → remaining 8.
  - `search=note` → 4 matching products; `search=DELL` → case-insensitive hit on "Dell XPS 15".
  - `category=Laptops` → 5 products, all in Laptops.
  - `sort=price&order=ASC` → prices ascending; `sort=rating` → ratings descending.
  - SQL-injection attempt in `sort` falls back to default sort safely.
  - Deactivated a product: public total dropped to 19, admin endpoint still returns 20, CUSTOMER on `/products/admin` → 403 (then reverted).

---

## Step 9 — Inventory Management and Product Status (ROADMAP_PART2)

**Goal:** Soft-delete pattern for products and stock visibility for admins.

### New/Changed Endpoints

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| DELETE | `/api/products/:id` | ADMIN | **Now a soft delete** — sets `is_active = false` instead of `DELETE` |
| PATCH | `/api/products/admin/:id/status` | ADMIN | Toggle a product active/inactive |
| GET | `/api/products/admin/low-stock?threshold=` | ADMIN | Active products at/below the stock threshold (default 5) |

**PATCH `/api/products/admin/1/status`** →
```json
{ "status": "success", "data": { "id": 1, "name": "MacBook Pro 16\"", "is_active": false } }
```

**GET `/api/products/admin/low-stock`** →
```json
{ "status": "success", "data": [{ "id": 3, "name": "Lenovo ThinkPad X1 Carbon", "stock": 2, "image": "...", "category": "Laptops" }] }
```

### Backend Files

**`backend/src/services/productService.js`**
- `deleteProduct(id)` — changed from `DELETE FROM products` to `UPDATE ... SET is_active = false`. **Why:** a hard delete breaks `order_items.product_id` foreign keys — order history would reference a missing product. Soft delete hides the product from the storefront (Step 8 already filters `is_active = true` publicly) while preserving history.
- `toggleProductStatus(id)` — `SET is_active = NOT is_active`, returns `{ id, name, is_active }`.
- `getLowStockProducts(threshold = 5)` — active products with `stock_quantity <= threshold`, joined with category, ordered by stock ascending.

**`backend/src/controllers/productController.js`** — added `patchProductStatus` and `adminGetLowStock` (threshold parsed and clamped to ≥ 0); also fixed `removeProduct` to return **204 No Content** instead of the incorrect 201 it used to send with an empty body.

**`backend/src/routes/productRoutes.js`** — added `GET /admin/low-stock` and `PATCH /admin/:id/status`, both `protect + restrictTo("ADMIN")`, registered before `/:id`.

### Frontend Files

**`frontend/src/features/products/productService.js`** — added `toggleProductStatus(id)` and `getLowStockProducts(threshold)`.

**`frontend/src/features/admin/products/ProductsManagement.jsx`** — the previously dead trash-icon button is replaced with a working **Activate/Deactivate** toggle (same button style as UsersManagement). A separate delete button would be misleading now that delete *is* deactivation.

**`frontend/src/features/admin/dashboard/Dashboard.jsx`** — the plain out-of-stock text banner is upgraded to a **Low Stock Alerts** panel fetched from the new endpoint: product thumbnail, name, category, and an "N left" / "Out of stock" badge per row. Panel hides itself when nothing is low.

### Verification (live, seeded DB)

- Toggle product 1 → `is_active: false`, public total drops 20 → 19; toggle back → restored.
- `DELETE /api/products/2` → 204, and the row **still exists** in the DB with `is_active = f` (soft delete confirmed; then reverted).
- Set product 3 stock to 2 → low-stock endpoint returns it with `stock: 2` (then reverted).
- CUSTOMER on toggle and low-stock endpoints → 403.
- Lint (0 errors) + `vite build` pass.

---

## Step 10 — Reviews System (ROADMAP_PART2)

**Goal:** Purchase-verified product reviews; the product `rating` column becomes a computed average instead of a manually set value.

### New Endpoints (nested under products, like product images)

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/api/products/:productId/reviews` | Public | All reviews for a product, newest first |
| POST | `/api/products/:productId/reviews` | Authenticated buyer | Create a review (`{ rating: 1–5, comment? }`) |
| DELETE | `/api/products/:productId/reviews/:id` | Owner or ADMIN | Delete a review |

**GET** →
```json
{ "status": "success", "data": [{ "id": 1, "userId": 2, "firstName": "John", "lastName": "Doe", "rating": 5, "comment": "Best mouse I have ever used!", "createdAt": "..." }] }
```

**POST** `{ "rating": 4, "comment": "Great mouse" }` →
```json
{ "status": "success", "data": { "id": 34, "userId": 2, "rating": 4, "comment": "Great mouse", "createdAt": "..." } }
```

### Business Rules (enforced server-side)

1. **Purchase-verified:** you can only review a product that appears in one of your orders with `order_status = 'delivered'` → otherwise 403. (This is why Step 7 standardized on a `delivered` status.)
2. **One review per user per product** → duplicate returns 400; backed by a DB `UNIQUE (user_id, product_id)` constraint so it holds even under race conditions.
3. **Rating 1–5 integer** enforced by zod (and the existing DB CHECK).
4. **Delete: owner or admin only** → someone else's review returns 403.
5. After every create/delete, `products.rating` is recalculated as `AVG(rating)::numeric(2,1)` (0 when no reviews remain).

### Backend Files

- **`backend/src/services/reviewService.js` (NEW)** — `getProductReviews`, `createReview` (purchase + duplicate checks), `deleteReview` (ownership/admin check), and a shared `refreshProductRating` helper.
- **`backend/src/controllers/reviewController.js` (NEW)** — `getReviews`, `postReview`, `removeReview`.
- **`backend/src/validation/review.schema.js` (NEW)** — `createReviewSchema`.
- **`backend/src/routes/reviewRoutes.js` (NEW)** — nested router with `mergeParams: true` (same pattern as `productImageRoutes.js`).
- **`backend/src/app.js`** — mounted `app.use("/api/products/:productId/reviews", reviewRoutes)`.
- **`backend/db/schema.sql`** — added `UNIQUE (user_id, product_id)` constraint + `idx_reviews_product` / `idx_reviews_user` indexes. Also applied to the live DB.

### Frontend Files

- **`frontend/src/features/products/reviewService.js` (NEW)** — get/create/delete API client.
- **`frontend/src/features/products/ProductReviews.jsx` (NEW)** — reviews section for the product page:
  - Review list with avatar initial, name, date, star display, comment, and a delete button visible only to the review's owner or an admin.
  - Inline review form (interactive star picker + optional comment) shown only to logged-in users who haven't already reviewed. Server errors (e.g. "You can only review products you have purchased") surface directly in the form.
  - Design decision: the form is always offered to logged-in users rather than pre-checking purchase history client-side — the server is the source of truth and one clear error message beats duplicating the purchase-check logic in the browser.
- **`frontend/src/features/products/ProductDetails.jsx`** — renders `<ProductReviews>` between the product card and Related Products; after a review is created/deleted it re-fetches the product so the header rating stays in sync with the recalculated average.

### Verification (live, seeded DB)

- Public GET returns the seeded review for product 6.
- Duplicate review → 400 "You already reviewed this product".
- Review of a never-purchased product → 403 "You can only review products you have purchased".
- Deleting someone else's review → 403; deleting your own → 204 and product rating recalculated to 0.0; re-creating with rating 4 → product rating became 4.0.
- Anonymous POST → 401; `rating: 7` → 400 (zod).
- Seed data restored afterward. Lint (0 errors) + `vite build` pass.

---

## Step 11 — Security Hardening (ROADMAP_PART2)

**Goal:** Protect the API against brute-force attacks, common browser-based attacks, and blind debugging — with three small, industry-standard middleware packages.

### Files Changed

- **`backend/package.json`** — added `helmet`, `morgan`, `express-rate-limit` (0 vulnerabilities reported).
- **`backend/src/app.js`** — wired all three in, plus env-driven CORS.

### What Each Package Is and Why It's Here

#### 1. `helmet` — HTTP security headers

**What it is:** Express middleware that sets ~15 HTTP response headers that tell the browser to disable dangerous behaviors. One line of code, no logic of your own.

**What it protects against, header by header (the important ones):**

| Header it sets | Attack it blocks | How |
|---|---|---|
| `X-Frame-Options: SAMEORIGIN` | **Clickjacking** — an attacker embeds your site in an invisible `<iframe>` on their page and tricks users into clicking your "Delete account" button while thinking they're clicking something else | Browser refuses to render your pages inside iframes on other domains |
| `X-Content-Type-Options: nosniff` | **MIME sniffing** — a user uploads a "image" that's actually JavaScript; old browsers would "sniff" the content and execute it | Browser trusts only the declared `Content-Type`, never guesses |
| `Strict-Transport-Security` | **Protocol downgrade / cookie hijacking** — an attacker on public Wi-Fi forces the connection to plain HTTP and reads the JWT cookie | Browser remembers to *only* use HTTPS for this domain (matters once deployed behind HTTPS) |
| `Cross-Origin-Opener-Policy` | Cross-window attacks like tab-nabbing from popups | Isolates your window from cross-origin popups |
| `Referrer-Policy: no-referrer` | Leaking URLs (which may contain IDs/tokens) to third-party sites users click through to | Strips the `Referer` header |
| `X-DNS-Prefetch-Control: off` | Minor privacy leak of what domains your page references | Disables speculative DNS lookups |

**One customization was required:** `crossOriginResourcePolicy: { policy: "cross-origin" }`. Helmet's default for this header is `same-origin`, which would have made the browser refuse to render product images served from `http://localhost:5000/uploads/...` inside the frontend at `http://localhost:5173` (different origin). This is the standard relaxation for an API that serves public images to a separate frontend.

#### 2. `morgan` — request logging

**What it is:** Middleware that prints one line per HTTP request: method, URL, status code, response time, response size.

**Why it matters:** without request logs, a production bug report like "checkout didn't work yesterday" is undebuggable — you can't see what request came in, what status went out, or how long it took. With morgan you can grep the log for `POST /api/orders` and see exactly what happened and when.

**Configuration chosen:** `morgan("dev")` in development (short, colorized — e.g. `GET /api/products 200 11.5 ms`) and `morgan("combined")` when `NODE_ENV=production` (Apache-style lines including IP, timestamp, and user agent — the format log-analysis tools expect). Controlled by the same `NODE_ENV` variable Step 12 sets.

#### 3. `express-rate-limit` — brute-force protection

**What it is:** Middleware that counts requests per IP address in a sliding time window and rejects requests over the limit with **429 Too Many Requests**.

**Why it matters here:** without it, an attacker can try thousands of passwords per minute against `POST /api/auth/login` (a *credential-stuffing* / *brute-force* attack). bcrypt makes each guess slow-ish, but nothing stops the attacker from guessing forever. The register endpoint gets the same protection so bots can't mass-create accounts.

**Configuration chosen:**
```js
windowMs: 15 * 60 * 1000,  // 15-minute window
max: 20,                   // 20 attempts per IP per window
standardHeaders: true,     // send RateLimit-* headers (modern standard)
legacyHeaders: false,      // skip the deprecated X-RateLimit-* ones
```
- **Only mounted on `/api/auth/login` and `/api/auth/register`** — not globally. Normal browsing (products, cart, orders) fires many legitimate requests per minute; rate-limiting those would break the shop for real users. Login attempts are the only place where "more than 20 in 15 minutes" is a red flag, not normal behavior.
- 20 per 15 min is generous for a human who forgot their password but useless for an attacker (≈1,900 guesses/day instead of millions).
- The 429 response body matches the project's `{ status: "fail", message }` error shape.
- The counter is in-memory: it resets on server restart and is per-process. Fine for a single-server deployment; a multi-server deployment would swap in a shared store (e.g. Redis) — deliberately not added now to avoid an unnecessary dependency.

#### 4. CORS tightened via environment variable

**Before:** `origin: "http://localhost:5173"` was hardcoded — deploying the frontend to a real domain would require a code change.

**After:** `origin: process.env.FRONTEND_URL || "http://localhost:5173"` — production sets `FRONTEND_URL=https://yourshop.com` in the environment, and no code changes. `credentials: true` stays because the JWT lives in a cookie that must be sent cross-origin.

**What CORS actually does (worth understanding):** the browser blocks a page on origin A from *reading* responses from origin B unless B's response carries `Access-Control-Allow-Origin: A`. Our API only ever grants `http://localhost:5173` (or `FRONTEND_URL`), so a malicious site cannot call the API with the victim's cookie and read the response. Note CORS is a *browser* protection — tools like curl ignore it, which is why the rate limiting and auth checks above still matter.

### Middleware Order (deliberate)

```
helmet → morgan → cors → rate limiters → static /uploads → json/cookies → routes → error handler
```
Security headers go on *every* response (including errors), logging captures *every* request (including rate-limited ones), and the limiter runs before any body parsing so rejected floods cost near-zero work.

### Verification (live)

- Response headers now include `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy: no-referrer`, and `Cross-Origin-Resource-Policy: cross-origin` (images still loadable from the frontend).
- 21 rapid wrong-password login attempts: first 20 → 401, **21st → 429** with the JSON message; `RateLimit-Limit: 20`, `RateLimit-Remaining: 0` headers present.
- Normal API traffic unaffected (`GET /api/products` still returns data; no limiter on shop routes).
- Morgan prints `GET /api/products 200 11.5 ms - 2919` style lines to stdout.
- CORS grant still `http://localhost:5173` with `credentials: true`.

