# Gelana — Stationary & Repair E-Commerce Platform

A production-style full-stack e-commerce application built as a hands-on learning journey to master modern backend and frontend architecture, security hardening, database design, and clean UI/UX practices.

---

## Project Overview

Gelana is a complete e-commerce platform for a stationary and device repair shop. The project was built deliberately to learn and apply production-grade engineering practices, not just to make something work — but to understand *why* it is built a certain way.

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
| Multer | File upload handling |
| express-rate-limit | Brute-force protection |
| dotenvx | Environment variable management |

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
│   │   ├── connection.js       # PostgreSQL connection pool
│   │   ├── schema.sql          # Database schema (tables, constraints)
│   │   └── seed.sql            # Initial seed data
│   ├── src/
│   │   ├── app.js              # Express app setup (middleware, routes)
│   │   ├── controllers/        # Request/response handlers
│   │   ├── middleware/         # Auth, validation, error, upload
│   │   ├── routes/             # API route definitions
│   │   ├── services/           # Business logic and SQL queries
│   │   ├── utils/              # AppError, catchAsync, JWT helpers
│   │   └── validation/         # Zod schemas
│   ├── uploads/                # Uploaded product images (gitignored in prod)
│   ├── server.js               # Server entry point
│   └── package.json
│
├── PROJECT_LEARNING_GUIDE.md   # Deep-dive architecture study guide
├── PROJECT_STATUS.md           # Development log and decisions
├── CLAUDE.md                   # AI assistant context file
└── README.md
```

---

## Setup Instructions

### Requirements

- Node.js v20+
- PostgreSQL v15+
- npm v9+

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd gelana-stationary-and-repair
```

### 2. Database setup

Create the database and run the schema:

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

Edit `backend/.env` with your values:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=gelana_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=a_long_random_secret
JWT_EXPIRES_IN=7d

NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 4. Frontend environment

```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### 5. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 6. Run the application

```bash
# Start backend (from backend/)
npm run dev

# Start frontend (from frontend/)
npm run dev
```

The frontend will be available at `http://localhost:5173`.  
The API will be available at `http://localhost:5000`.

### Development Commands

| Command | Location | Description |
|---|---|---|
| `npm run dev` | `backend/` | Start backend with hot reload (nodemon) |
| `npm run dev` | `frontend/` | Start Vite dev server |
| `npm run build` | `frontend/` | Build production bundle |
| `npm run lint` | `frontend/` | Run ESLint |

---

## GitHub Repository Description

> Full-stack e-commerce platform built as a structured learning project to master Express.js, Node.js, PostgreSQL, JWT authentication, security hardening, RESTful API design, and modern React architecture with shadcn/ui — developed with production-ready practices throughout.
