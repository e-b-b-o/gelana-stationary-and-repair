# Gelana Stationery & Repair — Technical Documentation

This guide serves as the complete technical documentation for the Gelana Stationery & Repair platform. It is designed to help developers onboard quickly, understand the architectural decisions, and maintain or extend the application.

---

## 1. Project Overview

**Gelana** is a modern, full-stack e-commerce and service booking platform. It caters to a dual business model: selling physical products (stationery, tech accessories, laptops) and offering in-store repair services. 

### Main Features
- **Product Catalog & Cart:** Full e-commerce functionality with categories, search, shopping cart, and wishlist.
- **Secure Checkout:** A streamlined, distraction-free checkout flow for high conversion rates.
- **Service Booking:** An appointment system for booking device repairs.
- **Admin Dashboard:** A comprehensive backend interface for managing products, inventory, orders, users, and bookings.
- **User Authentication:** Secure JWT-based authentication with protected routes for users and role-based access for admins.
- **Product Reviews:** Users can leave ratings and reviews for purchased items.

### Core User Flow
1. **Discovery:** User browses products or repair services.
2. **Authentication:** User registers or logs in.
3. **Action:** User adds items to the cart or selects a repair time slot.
4. **Checkout:** User proceeds through a secure, focused checkout layout.
5. **Fulfillment:** Admin views the order/booking in the dashboard and processes it.

---

## 2. Architecture

Gelana uses a **Client-Server Architecture** with a clear separation of concerns.

### Frontend
- **Framework:** React 18, built with Vite for rapid development.
- **Routing:** React Router v6 using a multi-layout architecture (e.g., standard layout vs. focused checkout layout).
- **Styling:** Tailwind CSS combined with `shadcn/ui` for accessible, unstyled component primitives.
- **State Management:** React Context API + `useReducer` for global state (Auth, Cart, Wishlist). No Redux is used to keep the bundle size small.
- **API Communication:** Axios interceptors configured in `src/lib/axios.js` to automatically attach credentials (HttpOnly cookies) and handle global error responses.

**Important Directories:**
- `src/features/`: Domain-driven component grouping (e.g., auth, products, cart, admin).
- `src/components/ui/`: Reusable, generic UI components (Buttons, Inputs, Modals).
- `src/app/`: Core application setup (`App.jsx`, `router.jsx`).
- `src/utils/`: Helper functions like currency formatting and URL resolution.

### Backend
- **Framework:** Node.js with Express.js.
- **Architecture Pattern:** Layered architecture (`Routes` → `Controllers` → `Services`).
- **Validation:** Zod schemas are used in middleware to strictly validate incoming request payloads before they reach the controller.
- **Error Handling:** A global error-handling middleware catches all asynchronous errors via a `catchAsync` wrapper, formatting them into consistent JSON responses.

**Important Directories:**
- `src/controllers/`: Handle HTTP requests and responses.
- `src/services/`: Contain all business logic and direct database SQL queries.
- `src/routes/`: Map HTTP methods/endpoints to controllers.
- `src/middleware/`: Auth verification, error catching, and validation.

### Database
- **Engine:** PostgreSQL 16+.
- **Connection:** Managed via `pg` (node-postgres) connection pool.
- **Schema Management:** Raw SQL files located in the `db/` folder (`schema.sql`, `seed.sql`). 

**Key Tables & Relationships:**
- `users`: Core identity table.
- `products`: Physical goods catalog.
- `product_images`: 1-to-many relationship with products for gallery views.
- `orders` & `order_items`: Transaction records linking users to purchased products.
- `bookings`: Repair appointment records linking users to service types and times.

---

## 3. Authentication & Security

Security is deeply integrated into the application's architecture:

- **Registration/Login:** Passwords are mathematically hashed using `bcrypt` before database insertion.
- **JWT & Cookies:** Upon successful login, the server signs a JSON Web Token and attaches it to an **HttpOnly, Secure, SameSite=Strict** cookie. This prevents Cross-Site Scripting (XSS) attacks from stealing the token.
- **Protected Routes:** The `protect` middleware extracts the token from the cookie, verifies the signature, and attaches the `req.user` object for downstream use.
- **Role-Based Authorization:** The `restrictTo('admin')` middleware ensures only users with the admin role can access sensitive endpoints (like product creation).
- **Data Sanitization:** Zod prevents NoSQL/SQL injection payloads from passing the validation layer, while `pg` parameterized queries (`$1, $2`) ensure absolute safety at the database level.

---

## 4. Product & Image System

The platform supports a robust, production-ready image handling workflow:

- **Storage:** Product images are hosted on **Cloudinary**, a dedicated asset delivery network (CDN). This reduces the load on the Node.js server.
- **Database Tracking:** The `products.thumbnail_url` acts as the primary image reference for list views. The `product_images` table allows for multiple gallery images per product, storing the Cloudinary secure URLs.
- **Frontend Resolution:** The `getImageUrl()` utility function in the frontend intelligently determines if an image is a local upload path or an external Cloudinary URL, ensuring zero broken links regardless of the deployment environment.
- **Migration scripts:** The repository contains node scripts to automate batch uploading and mapping local assets to Cloudinary.

---

## 5. Deployment Guide

### Frontend Deployment
- **Platform:** Vercel, Netlify, or Render static hosting.
- **Process:** Built via `npm run build` which outputs optimized static files to the `dist/` directory.
- **Environment Variables:**
  - `VITE_API_URL`: Must point to the deployed backend URL (e.g., `https://api.gelana.com`).

### Backend Deployment
- **Platform:** Render, Heroku, or DigitalOcean App Platform.
- **Process:** Node server executed via `npm start` (`node server.js`).
- **Environment Variables:**
  - `DATABASE_URL`: The production PostgreSQL connection string.
  - `JWT_SECRET` & `JWT_EXPIRES_IN`: For token signing.
  - `FRONTEND_URL`: For CORS configuration to allow cross-origin requests.
  - `CLOUDINARY_*`: API keys for image uploads.

### Database Deployment
- **Platform:** Neon Serverless Postgres, Supabase, or AWS RDS.
- **Process:** Run `schema.sql` via psql or a DB client against the production instance to initialize the tables.

---

## 6. Development Workflow

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (running locally or via Docker)

### Installation & Local Setup

1. **Clone the repository.**
2. **Install dependencies:**
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```
3. **Database Setup:**
   Create a local PostgreSQL database named `gelana_db`.
   ```bash
   psql -U postgres -c "CREATE DATABASE gelana_db;"
   psql -U postgres -d gelana_db -f backend/db/schema.sql
   psql -U postgres -d gelana_db -f backend/db/seed.sql
   ```
4. **Environment Variables:**
   Copy `.env.example` to `.env` in the `backend/` directory and update the database credentials and Cloudinary keys.
   Copy `.env.example` to `.env` in the `frontend/` directory.

5. **Run Development Servers:**
   - Backend: `cd backend && npm run dev` (runs on port 5000)
   - Frontend: `cd frontend && npm run dev` (runs on port 5173)

---

## 7. Lessons Learned & Architectural Decisions

- **Why Context API over Redux:** For an e-commerce site of this scale, Redux introduces unnecessary boilerplate. Combining React Context with `useReducer` provided the exact same unidirectional data flow and predictability for the Cart and Auth states without the overhead.
- **Why Tailwind + shadcn/ui:** Relying on component libraries like Material UI often makes applications look generic and adds massive bundle sizes. `shadcn/ui` provided accessible, unstyled primitives (like Dialogs and Dropdowns) that we completely customized using Tailwind to match Gelana's brand identity.
- **Multi-Layout Routing Strategy:** By splitting the React Router into a standard `<Layout />` and a minimal `<FocusedLayout />`, we significantly improved the UX. Checkout and Auth screens no longer feature distracting navigation bars, mirroring the conversion-optimized funnels of platforms like Shopify and Stripe.
- **Raw SQL over ORM:** We opted for raw parameterized SQL queries using `pg` in the Service layer rather than an ORM like Prisma or Sequelize. This forced a deeper understanding of relational data and resulted in highly optimized, fine-tuned queries without the abstraction overhead.
- **Decoupled Asset Management:** Migrating from local file uploads (`/uploads`) to Cloudinary solved a major deployment hurdle. Modern PaaS platforms (like Render or Heroku) have ephemeral file systems, meaning local uploads are deleted on every deployment. Cloudinary guarantees persistent, globally distributed asset delivery.

---

## 8. Internationalization (i18n) Architecture

Gelana supports three languages: **English (EN)**, **Amharic (አማ)**, and **Afaan Oromo (AO)**. English is the default.

### Why a Custom i18n System?

We deliberately avoided third-party i18n libraries (like `i18next`) to keep the bundle lightweight and dependencies minimal. The custom approach is small (~50 lines of context code) and easy to replace later if the project scales to require more languages or server-side rendering.

### How It Works

**1. Locale Files (`src/i18n/locales/`)**

Each language is a plain JavaScript object:
```js
// en.js
const en = {
  nav: { home: "Home", products: "Products" },
  auth: { welcomeBack: "Welcome Back" },
  // ...all UI strings organized by feature
};
export default en;
```
The `am.js` and `om.js` files mirror the same structure with translated values.

**2. Language Context (`src/i18n/LanguageContext.jsx`)**

A React Context provides the `t()` function application-wide:
```jsx
const { t } = useLanguage();
<h1>{t("nav.home")}</h1>   // resolves "Home" in EN, "መነሻ" in AM
```

The `t()` function uses **dot-notation resolution**: `t("auth.welcomeBack")` navigates the locale object as `locale["auth"]["welcomeBack"]`. If a key is missing, it falls back to English gracefully.

**3. Persistence**

The selected locale is saved to `localStorage` under the key `gelana_locale`. When the page loads, the app reads this value so the language preference is remembered across sessions.

**4. Language Switcher (`src/ui/LanguageSwitcher.jsx`)**

A dropdown in the Navbar (beside the Cart icon, visible on both desktop and mobile) lets users switch languages. On mobile, the brand name shortens from **GelanaTech** to **GT** to prevent overflow.

### How to Add a New Language

1. Create `src/i18n/locales/xx.js` (copy `en.js` as a template).
2. Add `{ code: "xx", label: "Language Name", short: "XX" }` to the `LANGUAGES` array in `src/i18n/index.js`.
3. Import and add the new locale to the `locales` map in `LanguageContext.jsx`.

### How to Translate a New Component

```jsx
import { useLanguage } from "../../i18n/LanguageContext";

function MyComponent() {
  const { t } = useLanguage();
  return <h1>{t("section.myKey")}</h1>;  // add key to all 3 locale files
}
```

### Backend DB-Backed Translations

For **product names, descriptions, and categories**, translations are stored in the database:

| Table | Purpose |
|---|---|
| `product_translations` | `(product_id, locale, name, description)` |
| `category_translations` | `(category_id, locale, name)` |

#### Fallback Strategy
The `productService.js` and `categoriesService.js` perform a `LEFT JOIN` on these tables, using `COALESCE(pt.name, p.name)` — so if no translation row exists, the original English name is returned automatically without causing 500 errors.

#### Migration Process
During the migration to multilingual support, existing products and categories automatically received an 'en' translation row (e.g., `INSERT INTO product_translations ... ON CONFLICT DO NOTHING`). This ensures the translation tables are fully hydrated with baseline data without losing historical records.

#### How New Translations Are Handled
When an admin creates or updates a product/category via the dashboard:
1. The base `products` or `categories` table is updated.
2. An `ON CONFLICT DO UPDATE` query automatically syncs the 'en' baseline translation in the `product_translations` and `category_translations` tables within a database transaction.
3. This guarantees the 'en' translation record is always in sync with the primary English product record.

The active locale is forwarded via an `X-Locale` request header (set automatically by the Axios request interceptor in `src/lib/axios.js`).

---

## 9. Database Migrations

To ensure safe, reproducible deployments across environments (local, staging, production), we use a **simple, idempotent migration system**.

### The Migration Runner (`backend/src/db/migrate.js`)

The migration system:
1. Creates a `schema_migrations` table to track which migrations have been applied
2. Reads all `.sql` files in `backend/db/migrations/` in alphabetical order
3. Applies only unapplied migrations in a database transaction
4. Rolls back if any migration fails
5. Runs **automatically on server startup** (before `app.listen()`)

### How to Write a Migration

Migrations must be **idempotent** (safe to run multiple times):
- Use `CREATE TABLE IF NOT EXISTS` instead of `CREATE TABLE`
- Use `ALTER TABLE ... IF EXISTS`
- Use `INSERT ... ON CONFLICT DO NOTHING` for data migrations

```sql
-- Example: 003_add_new_column.sql
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'new_column'
  ) THEN
    ALTER TABLE users ADD COLUMN new_column TEXT;
  END IF;
END
$$;
```

### Migration File Naming

Always use a numeric prefix to ensure migrations run in the correct order:
```
001_add_cloudinary_public_id.sql
002_add_product_translations.sql
003_add_new_feature.sql
```

### Deployment Safety

The migration runner is integrated into the server startup process (`backend/server.js`):
1. **No manual SQL execution needed** in production
2. **Rollback support** via explicit reverse migrations (or point-in-time recovery)
3. **Backwards compatibility** — all migrations are additive and don't remove columns without prior deprecation

### Running Migrations Manually

You can also run migrations via the CLI:
```bash
cd backend
node src/db/migrate.js
```

---

## 10. Cloudinary Image Optimization

Gelana uses Cloudinary for image hosting. We apply **automatic URL-based transformations** to dramatically reduce image sizes — no re-uploading required.

### The Core Helper: `getImageUrl(url, width)`

Located at `src/utils/getImageUrl.js`, this is the **single place** where all image URL handling lives.

```js
getImageUrl(product.image, 400)
// Input:  https://res.cloudinary.com/lggovb15/image/upload/v123/products/item.png
// Output: https://res.cloudinary.com/lggovb15/image/upload/f_auto,q_auto,c_limit,w_400/v123/products/item.png
```

The helper:
1. **Detects Cloudinary URLs** by checking for `res.cloudinary.com`.
2. **Skips already-transformed URLs** (idempotent).
3. **Falls back safely** for local uploads (`/uploads/...`) and external URLs.

### What Each Parameter Does

| Parameter | Meaning | Why It Matters |
|---|---|---|
| `f_auto` | **Format Auto** — serves WebP or AVIF to browsers that support it, JPEG/PNG as fallback | WebP is ~30% smaller than JPEG at the same quality |
| `q_auto` | **Quality Auto** — Cloudinary picks the best compression level per image | Reduces size without noticeable visual loss |
| `c_limit` | **Crop Limit** — never upscales a small image | Prevents blurry enlargements |
| `w_{N}` | **Width** — resize to N pixels wide | Serves the exact size needed, not a 3MB original |

### Width Guidelines

| Context | Width Used | Rationale |
|---|---|---|
| Product cards | `400` | Grid card ~280–360px wide; 400px is enough for 2x Retina |
| Product detail hero | `800` | Full-width on mobile, 50% on desktop |
| Thumbnails (cart, wishlist, admin) | `200` | Small display; 200px is more than sufficient |

### Lazy Loading

All images **below the fold** include `loading="lazy"`, which tells the browser to defer downloading them until the user scrolls near them. The hero image does **not** get lazy loading, as it is immediately visible and lazy-loading it would delay the Largest Contentful Paint (LCP).

### How to Use in New Components

```jsx
import { getImageUrl } from "../../utils/getImageUrl";

// For a product card
<img src={getImageUrl(product.image, 400)} alt={product.name} loading="lazy" />

// For a product detail hero image (no lazy loading)
<img src={getImageUrl(product.image, 800)} alt={product.name} />

// For a small thumbnail
<img src={getImageUrl(item.image, 200)} alt={item.name} loading="lazy" />
```

> **Never pass a raw Cloudinary URL directly into `<img src={...} />`** without going through `getImageUrl()`. This ensures every image automatically gets optimization and the helper remains the single source of truth.
