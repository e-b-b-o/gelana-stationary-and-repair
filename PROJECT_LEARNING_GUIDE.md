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
