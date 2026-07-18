# Gelana — Stationary & Repair E-Commerce Platform

A production-style full-stack e-commerce application built as a hands-on learning journey to master modern backend and frontend architecture, security hardening, database design, and clean UI/UX practices.

---

## Project Overview

Gelana is a complete e-commerce platform for a stationary and device repair shop. The project was built deliberately to learn and apply production-grade engineering practices — not just to make something work, but to understand *why* it is built a certain way.

**Topics practiced and applied during this project:**

- Node.js & Express.js server design
- PostgreSQL database schema design & raw SQL
- Backend layered architecture (Routes → Controllers → Services)
- RESTful API design
- JWT authentication with HttpOnly cookies
- Role-based access control (user vs. admin)
- Security hardening (Helmet, CORS, rate limiting, parameterized queries)
- Input validation with Zod
- Centralized error handling
- React application structure and state management (Context + `useReducer`)
- Frontend API integration with Axios
- Component-driven UI with `shadcn/ui`
- Clean UI/UX with Tailwind CSS
- File upload handling with Multer

---

## Features

| Area | Feature |
|---|---|
| **Auth** | Register, login, logout with JWT stored in HttpOnly cookies |
| **Auth** | Role-based route protection (user / admin) |
| **Products** | Browse, search, filter, and sort products by category |
| **Products** | Product detail page with image gallery and reviews |
| **Cart** | Add, remove, and update items; persisted to database |
| **Wishlist** | Save products to a personal wishlist |
| **Orders** | Multi-step checkout (contact → delivery → payment) |
| **Orders** | Order history and order detail view |
| **Bookings** | Book a repair service; manage booking status |
| **User** | Edit profile, manage delivery addresses |
| **Admin** | Dashboard with revenue and order metrics |
| **Admin** | Full product CRUD with image upload |
| **Admin** | Category management |
| **Admin** | Order management with status updates |
| **Admin** | User management |
| **Admin** | Booking management with status updates and notes |
| **API** | Consistent REST API with proper HTTP status codes |
| **Security** | Helmet HTTP headers, CORS policy, rate limiting on auth routes |
| **Security** | Parameterized SQL queries (no SQL injection) |
| **Security** | Zod schema validation on all incoming request bodies |

---

## Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 8 | Build tool and dev server |
| Tailwind CSS v4 | Utility-first styling |
| shadcn/ui | Accessible, unstyled component primitives |
| Radix UI | Headless UI components (Dialog, Select, Dropdown) |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| Recharts | Admin dashboard charts |
| Lucide React | Icon library |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js v5 | Web framework |
| PostgreSQL | Relational database |
| `pg` (node-postgres) | Database driver |
| JSON Web Tokens | Stateless authentication |
| Zod | Request body validation |
| Bcrypt | Password hashing |
| Helmet | HTTP security headers |
| Morgan | Request logging |
| Multer & Cloudinary | File upload handling and cloud storage |
| express-rate-limit | Brute-force protection |
| dotenv | Environment variable management |

---

## Project Structure

```
gelana-stationary-and-repair/
├── frontend/                   # React application (Vite)
│   ├── public/                 # Static assets (favicon, icons)
│   ├── src/
│   │   ├── app/                # App entry, router, providers
│   │   ├── components/ui/      # shadcn/ui base components
│   │   ├── features/           # Feature-sliced modules
│   │   │   ├── admin/          # Admin dashboard + management pages
│   │   │   ├── auth/           # Login, signup, auth context
│   │   │   ├── booking/        # Repair booking flow
│   │   │   ├── cart/           # Shopping cart
│   │   │   ├── checkout/       # Multi-step checkout
│   │   │   ├── home/           # Landing page sections
│   │   │   ├── order/          # Order history and details
│   │   │   ├── products/       # Product listing and details
│   │   │   ├── user/           # Profile and address management
│   │   │   └── wishlist/       # Wishlist
│   │   ├── lib/                # Axios instance, utility functions
│   │   ├── ui/                 # Shared layout components (Navbar, Footer)
│   │   └── utils/              # Formatting helpers, validators
│   └── package.json
│
├── backend/                    # Node.js / Express API
│   ├── db/
│   │   ├── connection.js       # PostgreSQL connection pool (SSL-aware)
│   │   ├── schema.sql          # Database schema (tables, constraints)
│   │   └── seed.sql            # Initial seed data
│   ├── src/
│   │   ├── app.js              # Express app setup (middleware, routes)
│   │   ├── config/             # Cloudinary and env validation
│   │   ├── controllers/        # Request/response handlers
│   │   ├── middleware/         # Auth, validation, error, upload
│   │   ├── routes/             # API route definitions
│   │   ├── services/           # Business logic and SQL queries
│   │   ├── utils/              # AppError, catchAsync, JWT helpers
│   │   └── validation/         # Zod schemas
│   ├── uploads/                # Maintained for local backups/legacy
│   ├── server.js               # Server entry point
│   └── package.json
│
├── PROJECT_LEARNING_GUIDE.md   # Deep-dive architecture study guide
├── CLAUDE.md                   # AI assistant context file
└── README.md
```

---

## Local Development Setup

### Requirements

- Node.js v20+
- PostgreSQL v15+
- npm v9+

### 1. Clone the repository

```bash
git clone https://github.com/e-b-b-o/gelana-stationary-and-repair.git
cd gelana-stationary-and-repair
```

### 2. Database setup

```bash
psql -U postgres -c "CREATE DATABASE gelana_db;"
psql -U postgres -d gelana_db -f backend/db/schema.sql
# Optional: load seed data
psql -U postgres -d gelana_db -f backend/db/seed.sql
```

### 3. Backend environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` — at minimum set:

```env
DB_PASSWORD=your_postgres_password
JWT_SECRET=a_long_random_secret_generated_by_node

# Cloudinary credentials
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Frontend environment

```bash
cp frontend/.env.example frontend/.env
```

The default `VITE_API_URL=http://localhost:5000` works for local development without changes.

### 5. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 6. Run the application

```bash
# Terminal 1 — Backend (from backend/)
npm run dev

# Terminal 2 — Frontend (from frontend/)
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:5000`

### Development Commands

| Command | Location | Description |
|---|---|---|
| `npm run dev` | `backend/` | Start backend with hot reload (nodemon) |
| `npm start` | `backend/` | Start backend without hot reload (production) |
| `npm run dev` | `frontend/` | Start Vite dev server |
| `npm run build` | `frontend/` | Build production bundle |
| `npm run lint` | `frontend/` | Run ESLint |

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `PORT` | No | Port the server listens on (cloud platforms inject this) | `5000` |
| `NODE_ENV` | Yes | Runtime environment (`development` or `production`) | `production` |
| `DATABASE_URL` | No | Full connection string (e.g. Neon, Render). Overrides DB_* vars | `postgres://user:pass@host/db` |
| `DB_HOST` | Yes* | PostgreSQL host (*not required if DATABASE_URL is set) | `localhost` |
| `DB_PORT` | Yes* | PostgreSQL port | `5432` |
| `DB_NAME` | Yes* | Database name | `gelana_db` |
| `DB_USER` | Yes* | Database user | `postgres` |
| `DB_PASSWORD` | Yes* | Database password | `secretpassword` |
| `DB_SSL` | No | SSL mode (`false`, `true`, `no-verify`) | `true` |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens (min 32 chars) | `<random hex string>` |
| `JWT_EXPIRES_IN` | Yes | JWT token lifetime (jsonwebtoken format) | `7d` |
| `JWT_EXPIRES_IN_MS` | No | Cookie maxAge in milliseconds | `604800000` |
| `FRONTEND_URL` | Yes (prod) | Allowed CORS origin — your deployed frontend URL | `https://gelana.vercel.app` |
| `COOKIE_SAME_SITE` | No | Cookie SameSite attribute (`lax` or `none`) | `none` |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name | `dyxxxxx` |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key | `1234567890` |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret | `abc123xyz` |

### Frontend (`frontend/.env`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_API_URL` | Yes | Base URL of the backend (no trailing slash, no `/api`) | `https://gelana-api.onrender.com` |

---

## Deployment Architecture

This project is pre-configured and professionally structured to be deployed on the following modern cloud stack:
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: Neon (Serverless PostgreSQL)
- **Image Storage**: Cloudinary

### 1. Database Deployment (Neon)

1. Create a free PostgreSQL database project on [Neon](https://neon.tech).
2. Copy the connection string provided (`postgres://...`).
3. Save this string as `DATABASE_URL` for your backend environment.
4. Run the schema and seed scripts from your local terminal against the live database:
   ```bash
   psql "your-neon-database-url" -f backend/db/schema.sql
   psql "your-neon-database-url" -f backend/db/seed.sql
   ```

### 2. Backend Deployment (Render)

1. Connect your GitHub repository to [Render](https://render.com) as a **Web Service**.
2. Set **Root Directory**: `backend`
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `npm start`
5. Add all required environment variables from the reference table above.
6. Ensure `NODE_ENV=production` is set.
7. Ensure `DATABASE_URL` is set to your Neon connection string.

### 3. Frontend Deployment (Vercel)

1. Connect your GitHub repository to [Vercel](https://vercel.com).
2. Set **Root Directory**: `frontend`
3. Set **Framework Preset**: Vite
4. Set **Build Command**: `npm run build`
5. Set **Output Directory**: `dist`
6. Add environment variable: `VITE_API_URL=https://your-backend-url.onrender.com` (No trailing slash)

### 4. Cross-Domain Cookie Setup

When the frontend and backend are deployed to **different domains** (e.g. Vercel frontend + Render backend):

```env
# backend/.env (production)
NODE_ENV=production
COOKIE_SAME_SITE=none
FRONTEND_URL=https://your-frontend.vercel.app
```

> **Note:** `SameSite=None` requires `Secure=true`, which is automatically set when `NODE_ENV=production`.

### File Uploads in Production (Cloudinary)

Because platforms like Render use ephemeral filesystems (the disk is wiped on every deployment), local file uploads are disabled in production. 

The application comes pre-configured with **Cloudinary** for permanent, secure image storage.

1. Sign up for a free account at [Cloudinary](https://cloudinary.com/).
2. Navigate to your Dashboard to find your Cloud Name, API Key, and API Secret.
3. Add these to your Render environment variables.
4. *Optional*: If you have existing local images in `/uploads/products/`, you can migrate them to Cloudinary and update your database automatically by running `npm run migrate-images` locally.

---

## Security Checklist

- [x] JWT stored in `HttpOnly` cookies (not accessible to JavaScript)
- [x] `Secure` cookie flag enabled in production
- [x] CORS restricted to known frontend origin
- [x] Helmet HTTP security headers
- [x] Rate limiting on `/api/auth/login` and `/api/auth/register`
- [x] All SQL queries use parameterized statements (no string interpolation)
- [x] Request body validation via Zod on all endpoints
- [x] Error responses never leak stack traces in production
- [x] Passwords hashed with bcrypt before storage
- [x] Environment variables validated at startup — server refuses to start if any are missing
