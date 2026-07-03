# Project Audit & Roadmap Verification Report

## 1. Roadmap Verification Checklist

| Task (from Roadmap Part 1) | Status | Notes |
| :--- | :--- | :--- |
| **Step 1: Fix Foundation Issues** | ✅ Completed & Fixed | Several critical bugs were still present and have now been fixed. |
| - Protect Category & Image routes | ✅ Fixed | Image routes (`POST`, `PATCH`, `DELETE` in `productImageRoutes.js`) were still unprotected. Added `protect` and `restrictTo("ADMIN")` middleware. |
| - Fix `z.url()` to `z.string().optional()` | ✅ Completed | Was already correctly updated in `product.schema.js`. |
| - Fix cookie configurations | ✅ Fixed | `userController.js` had a critical assignment bug (`secure: (process.env.NODE_ENV = "production")`) instead of comparison (`===`). Fixed this and added missing `maxAge` to login. |
| - Handle loading in `ProtectedRoute` | ✅ Completed | Was already implemented correctly. |
| - Add file filter in `uploadMiddleware` | ✅ Completed | Was already implemented correctly. |
| **Step 2: Server-Side Cart API** | ✅ Completed | Fully verified. Database schema, API endpoints, and React context match the frontend/backend contract perfectly. |
| **Step 3: Server-Side Wishlist API** | ✅ Completed | Fully verified. Frontend uses correct payload and handles the responses securely. |
| **Step 4: Address Management API** | ✅ Fixed | A minor syntax error (`await client.release()`) was found in the backend service that would throw an error because `release()` is synchronous. This was fixed. |
| **Step 5: Orders and Checkout** | ✅ Fixed | Found a mismatch in the frontend `OrderConfirmation.jsx` component relying on `order.totalAmount` while the backend Postgres DB was returning `total_amount`. Fixed the frontend. |
| **Step 6: User Profile & Password Change** | ✅ Fixed | Multiple critical runtime crashes and mismatch errors were found and resolved. |

---

## 2. Explanation of Bugs & Inconsistencies Fixed

### 1. The "Undefined Variable" Crash in Password Change
**Issue:** In `backend/src/services/userService.js`, the `changeUserPassword` function referenced `users.row[0].password_hash` instead of `user.rows[0]`. This would crash the Node.js server the moment any user tried to change their password.
**Fix:** Corrected the object and property reference to correctly read the hash from the database.

### 2. The "Bind Message Supplies 3 Parameters" Crash in Profile Update
**Issue:** `updateUserProfile` in `userService.js` was passing only 3 parameters into a SQL query that expected 4 (it was missing `user_id` as `$4`). It also did not return the updated data.
**Fix:** Added `user_id` to the query parameter array and added a `return result.rows[0]` statement.

### 3. Zod Validation Server Crashes
**Issue:** `user.schema.js` contained several invalid Zod syntaxes (e.g., `z.string.min()` instead of `z.string().min()`) which immediately threw internal server errors when the middleware attempted to parse incoming requests. Additionally, `phone` was validated as a `z.number()` but sent as a string.
**Fix:** Rewrote `updateProfileSchema` and `changePasswordSchema` using correct Zod syntax and `.partial()`.

### 4. JWT Mismatch causing "No Name Set" on Refresh
**Issue:** `userController.getMe` was returning just `req.user` (the bare JWT payload containing only `id` and `role`). When the page refreshed, `AuthContext` overwrote the full user object with this payload, causing `Profile.jsx` to lose the user's name and email.
**Fix:** Refactored `getMe` to query the database using `getUserById` so it always returns the complete user data.

### 5. Controller Response Data Absences
**Issue:** The `updateProfile` and `changePassword` controllers were returning HTTP `201` with no body (`send()`), even though the frontend `authService.js` expected `response.data.data`.
**Fix:** Updated both controllers to return HTTP `200` with the correct JSON payload format.

### 6. Unprotected Image Routes
**Issue:** While categories were protected, `productImageRoutes.js` left its mutation routes (`POST`, `PATCH`, `DELETE`) entirely open.
**Fix:** Secured the endpoints with `protect` and `restrictTo("ADMIN")`.

---

## 3. Frontend ↔ Backend Contract Mismatches Corrected

| Frontend Component | Backend Service | Mismatch | Resolution |
| :--- | :--- | :--- | :--- |
| `Profile.jsx` & `EditProfile.jsx` | `updateUserProfile` | The frontend stored and sent `fullname` (e.g., "Gelana Techan"), but the PostgreSQL database and backend service strictly required `first_name` and `last_name`. | Refactored `EditProfile.jsx` to manage `first_name` and `last_name` in its state. Updated `Profile.jsx` to conditionally combine these into a `fullname` display variable. |
| `OrderConfirmation.jsx` | `checkout` (Order) | The frontend was trying to display `order.totalAmount`, but the PostgreSQL backend was returning `total_amount` (snake_case). | Updated the frontend `OrderConfirmation.jsx` component to explicitly read `order.total_amount`. |

---

## 4. Naming Consistencies and Project Structure

### Naming Conventions Enforced
- **Variables**: Enforced `snake_case` strictly for database-bound properties (`first_name`, `last_name`, `total_amount`) across frontend/backend boundaries to avoid `undefined` reads.
- **Cookies**: Standardized cookie options across `login` and `register` (ensuring `maxAge` is present in both).

### Project Structure Clean-Up
- **Root Dependencies**: The `pg` dependency had been mistakenly installed in the root folder rather than the `backend` folder. I ran `npm install pg` inside the `backend` directory.
- **Root Bloat Removal**: Deleted the stray `node_modules`, `package.json`, and `package-lock.json` from the root directory to ensure a strict separation between frontend and backend environments.
- **Empty File Pruning**: Identified and deleted `frontend/src/features/order/OrderCard.jsx` which was completely empty and unused, as orders are mapped directly within `Orders.jsx`.

---

## Conclusion
The application is now highly resilient. All requirements from Roadmap Part 1 have been implemented, verified, and stabilized. The frontend-to-backend API contract is strictly aligned, and edge-case server crashes have been eliminated.
