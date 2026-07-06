import {
  getUserBookings,
  getUserBooking,
  createUserBooking,
  deleteUserBooking,
  getAllBookings,
  adminUpdateBooking,
} from "../services/bookingService.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";

// GET /api/bookings  — user sees only their bookings
export const getBookings = catchAsync(async (req, res, next) => {
  const bookings = await getUserBookings(req.user.id);

  res.status(200).json({
    status: "success",
    data: bookings,
  });
});

// GET /api/bookings/:id  — user sees one of their bookings
export const getBooking = catchAsync(async (req, res, next) => {
  const booking = await getUserBooking(req.user.id, req.params.id);

  res.status(200).json({
    status: "success",
    data: booking,
  });
});

// POST /api/bookings  — authenticated user creates a booking
export const createBooking = catchAsync(async (req, res, next) => {
  const booking = await createUserBooking(req.user.id, req.body);

  res.status(201).json({
    status: "success",
    data: booking,
  });
});

// DELETE /api/bookings/:id  — user cancels their own pending booking
export const deleteBooking = catchAsync(async (req, res, next) => {
  await deleteUserBooking(req.user.id, req.params.id);

  res.status(204).send();
});

// GET /api/bookings/admin  — admin sees all bookings (optional ?status= filter)
export const adminGetBookings = catchAsync(async (req, res, next) => {
  const { status } = req.query;
  const bookings = await getAllBookings(status || null);

  res.status(200).json({
    status: "success",
    data: bookings,
  });
});

// PATCH /api/bookings/admin/:id  — admin updates status and/or notes
export const adminPatchBooking = catchAsync(async (req, res, next) => {
  const booking = await adminUpdateBooking(req.params.id, req.body);

  res.status(200).json({
    status: "success",
    data: booking,
  });
});
