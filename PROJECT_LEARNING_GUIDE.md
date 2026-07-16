# Gelana - Project Learning Guide

This guide is designed to help you thoroughly understand the architecture, data flow, and implementation details of the Gelana e-commerce application. By following this learning path, you will transition from recognizing the code to deeply understanding how everything works together in a production-style application.

## Phase 1: Understand the Big Picture

Before diving into specific files, it's crucial to understand the high-level architecture of Gelana.

- **Architecture:** The application follows a classic client-server model. A React frontend (Vite) communicates via HTTP REST APIs to a Node.js/Express backend. Data is persisted in a PostgreSQL database.
- **Request Flow:** 
  1. A user interacts with the UI in the browser.
  2. The frontend makes an API call using `axios` (configured in `frontend/src/lib/axios.js`).
  3. The Express backend receives the request. The request goes through security middleware (`helmet`, `cors`), then route-specific middleware (authentication, validation).
  4. The request reaches the Controller, which delegates business logic to the Service layer.
  5. The Service layer queries PostgreSQL via `pg`.
  6. The response bubbles back up the chain and is displayed to the user.

---

## Phase 2: Backend Learning Path

The backend follows a layered architecture pattern. Study the files in this specific order:

1. **Entry Point (`backend/server.js` & `backend/src/app.js`)**
   - **Start here:** Look at how the Express app is created, how global middleware (CORS, Helmet, Rate Limiter) are applied, and how routes are mounted.
   - **Why it matters:** This is the skeleton of the backend. It shows you the security boundaries and request lifecycle.

2. **Database Connection (`backend/db/connection.js`)**
   - **Start here:** See how the `pg` Pool is configured using environment variables.
   - **Why it matters:** Every database query in the application relies on this connection pool.

3. **Routes (`backend/src/routes/`)**
   - **Start here:** Pick a specific feature, like `productRoutes.js`.
   - **Why it matters:** Routes map HTTP endpoints (like `GET /api/products`) to specific Controller functions and apply middleware like `protect` or `restrictTo`.

4. **Controllers (`backend/src/controllers/`)**
   - **Start here:** Look at `productController.js`.
   - **Why it matters:** Controllers handle the HTTP layer. They extract data from `req` (params, body, query), call the Service layer, and format the HTTP `res` (response). Notice how `catchAsync` wraps them to handle errors automatically.

5. **Services (`backend/src/services/`)**
   - **Start here:** Look at `productService.js`.
   - **Why it matters:** This is where the core business logic and raw SQL queries live. Isolating SQL queries here keeps the Controllers clean and makes the logic reusable.

6. **Authentication & Authorization (`backend/src/middleware/authMiddleware.js`)**
   - **Start here:** Study how JWT tokens are extracted from cookies, verified, and how the `req.user` object is populated.
   - **Why it matters:** This secures your application. Understand the difference between authentication (who are you?) and authorization (`restrictTo` - what are you allowed to do?).

7. **Validation (`backend/src/validation/`)**
   - **Start here:** Look at `user.schema.js` and `validationMiddleware.js`.
   - **Why it matters:** Using Zod ensures that the backend only processes strictly validated data, preventing injection attacks and bad data states.

8. **Error Handling (`backend/src/middleware/errorMiddleware.js` & `AppError.js`)**
   - **Start here:** See how `AppError` creates operational errors and how the global error middleware formats responses.
   - **Why it matters:** It prevents the server from crashing on bad requests and ensures consistent error messages for the frontend.

---

## Phase 3: Database Learning Path

Understanding the data schema is just as important as the code.

1. **Schema (`backend/db/schema.sql`)**
   - **What to study:** Look at the tables: `users`, `products`, `categories`, `orders`, `order_items`, `cart_items`. 
   - **Key Concepts:** Notice the foreign key relationships (e.g., `user_id` in `orders`), constraints (`UNIQUE`, `NOT NULL`), and indexing.

2. **Seed Data (`backend/db/seed.sql`)**
   - **What to study:** See how initial testing data is populated.

3. **Query Execution (`backend/src/services/*.js`)**
   - **What to study:** Look closely at how parameterized queries (`$1, $2`) are used in the services. Never use string interpolation for SQL queries to avoid SQL Injection.

---

## Phase 4: Frontend Learning Path

The frontend is a modern React application utilizing Context API for state and `shadcn/ui` for design.

1. **Application Entry (`frontend/src/main.jsx` & `frontend/src/app/App.jsx`)**
   - **What to study:** How the React tree is rendered, how the `RouterProvider` is set up, and where global Context providers wrap the app (`AppProviders.jsx`).

2. **Routing (`frontend/src/app/router.jsx`)**
   - **What to study:** Understand the distinction between public routes, protected user routes (`ProtectedRoute.jsx`), and admin routes (`AdminRoute.jsx`). Notice the nested layout structure.

3. **State Management (`frontend/src/features/`)**
   - **What to study:** Look at `AuthContext.jsx` and `authReducer.js`. 
   - **Why it matters:** The app uses the `useReducer` pattern combined with Context to manage complex global state without needing Redux.

4. **API Communication (`frontend/src/lib/axios.js` & `*Service.js` files)**
   - **What to study:** Check how the `axios` instance is configured with `withCredentials: true` to send cookies automatically. Look at `productService.js` to see how endpoints are called.

5. **UI Components & `shadcn/ui` (`frontend/src/components/ui/`)**
   - **What to study:** These are the base building blocks of your UI (buttons, inputs, dialogs). They use Tailwind CSS and Radix UI under the hood for accessibility. You own this code, which means you can tweak it to your exact needs.

6. **Feature Components (e.g., `frontend/src/features/products/Products.jsx`)**
   - **What to study:** See how state, context, services, and UI components come together to create a working page. Notice the loading states and error handling in the UI.

---

## Phase 5: Production Concepts

This project implements several concepts vital for production-grade applications:

- **Security:** Helmet for HTTP headers, CORS configuration, HttpOnly cookies for JWT storage (mitigating XSS), rate limiting (mitigating brute force), and parameterized SQL queries (mitigating SQLi).
- **Scalability:** Stateless authentication using JWTs means the backend doesn't need to store session state in memory, allowing you to run multiple instances of the backend easily.
- **Maintainability:** The modular architecture (Routes -> Controllers -> Services) makes the codebase predictable. Adding a new feature follows a strict, repeatable pattern.
- **UI/UX Consistency:** Using a unified design system (`shadcn/ui` + Tailwind) ensures the application looks professional and consistent without writing custom CSS for every component.
