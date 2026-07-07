import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/restrictTo.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import {
  createBookingSchema,
  adminUpdateBookingSchema,
} from "../validation/booking.schema.js";
import {
  getBookings,
  getBooking,
  createBooking,
  deleteBooking,
  adminGetBookings,
  adminPatchBooking,
} from "../controllers/bookingController.js";

const router = express.Router();

// All booking routes require authentication
router.use(protect);

// ADMIN routes — must come before /:id to avoid conflicts
router
  .route("/admin")
  .get(restrictTo("ADMIN"), adminGetBookings);

router
  .route("/admin/:id")
  .patch(
    restrictTo("ADMIN"),
    validationMiddleware(adminUpdateBookingSchema),
    adminPatchBooking,
  );

// USER routes
router
  .route("/")
  .get(getBookings)
  .post(validationMiddleware(createBookingSchema), createBooking);

router
  .route("/:id")
  .get(getBooking)
  .delete(deleteBooking);

export default router;
