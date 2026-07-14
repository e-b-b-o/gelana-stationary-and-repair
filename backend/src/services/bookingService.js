import { pool } from "../../db/connection.js";
import AppError from "../utils/AppError.js";

// USER: get all their own bookings
export async function getUserBookings(user_id) {
  const result = await pool.query(
    `SELECT
      id,
      device_type     AS "deviceType",
      device_brand    AS "deviceBrand",
      device_model    AS "deviceModel",
      service_type    AS "serviceType",
      problem_description AS "problemDescription",
      preferred_date  AS "preferredDate",
      status,
      admin_notes     AS "adminNotes",
      created_at      AS "createdAt"
    FROM bookings
    WHERE user_id = $1
    ORDER BY created_at DESC`,
    [user_id],
  );

  return result.rows;
}

// USER: get a single booking (ownership enforced)
export async function getUserBooking(user_id, booking_id) {
  const result = await pool.query(
    `SELECT
      id,
      device_type     AS "deviceType",
      device_brand    AS "deviceBrand",
      device_model    AS "deviceModel",
      service_type    AS "serviceType",
      problem_description AS "problemDescription",
      preferred_date  AS "preferredDate",
      status,
      admin_notes     AS "adminNotes",
      created_at      AS "createdAt"
    FROM bookings
    WHERE id = $1 AND user_id = $2`,
    [booking_id, user_id],
  );

  if (result.rows.length === 0) throw new AppError("Booking not found", 404);
  return result.rows[0];
}

// USER: create a booking
export async function createUserBooking(user_id, bookingData) {
  const {
    deviceType,
    deviceBrand,
    deviceModel,
    serviceType,
    problemDescription,
    preferredDate,
  } = bookingData;

  const result = await pool.query(
    `INSERT INTO bookings
      (user_id, device_type, device_brand, device_model, service_type, problem_description, preferred_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING
      id,
      device_type     AS "deviceType",
      device_brand    AS "deviceBrand",
      device_model    AS "deviceModel",
      service_type    AS "serviceType",
      problem_description AS "problemDescription",
      preferred_date  AS "preferredDate",
      status,
      admin_notes     AS "adminNotes",
      created_at      AS "createdAt"`,
    [
      user_id,
      deviceType,
      deviceBrand,
      deviceModel || null,
      serviceType,
      problemDescription,
      preferredDate,
    ],
  );

  return result.rows[0];
}

// USER: delete their own booking (only if still pending)
export async function deleteUserBooking(user_id, booking_id) {
  const existing = await pool.query(
    `SELECT id, status FROM bookings WHERE id = $1 AND user_id = $2`,
    [booking_id, user_id],
  );

  if (existing.rows.length === 0) throw new AppError("Booking not found", 404);
  if (existing.rows[0].status !== "pending") {
    throw new AppError("Only pending bookings can be cancelled", 400);
  }

  await pool.query(`DELETE FROM bookings WHERE id = $1 AND user_id = $2`, [
    booking_id,
    user_id,
  ]);
}

// ADMIN: get all bookings with user info, optionally filtered by status
export async function getAllBookings(status) {
  const conditions = [];
  const values = [];

  if (status) {
    conditions.push(`b.status = $${values.length + 1}`);
    values.push(status);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT
      b.id,
      b.user_id       AS "userId",
      u.first_name    AS "firstName",
      u.last_name     AS "lastName",
      u.email,
      b.device_type   AS "deviceType",
      b.device_brand  AS "deviceBrand",
      b.device_model  AS "deviceModel",
      b.service_type  AS "serviceType",
      b.problem_description AS "problemDescription",
      b.preferred_date AS "preferredDate",
      b.status,
      b.admin_notes   AS "adminNotes",
      b.created_at    AS "createdAt"
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    ${where}
    ORDER BY b.created_at DESC`,
    values,
  );

  return result.rows;
}

// ADMIN: update status and/or admin notes for any booking
export async function adminUpdateBooking(booking_id, updateData) {
  const { status, adminNotes } = updateData;

  const result = await pool.query(
    `UPDATE bookings
    SET
      status       = COALESCE($1, status),
      admin_notes  = COALESCE($2, admin_notes),
      updated_at   = CURRENT_TIMESTAMP
    WHERE id = $3
    RETURNING
      id,
      user_id         AS "userId",
      device_type     AS "deviceType",
      device_brand    AS "deviceBrand",
      device_model    AS "deviceModel",
      service_type    AS "serviceType",
      problem_description AS "problemDescription",
      preferred_date  AS "preferredDate",
      status,
      admin_notes     AS "adminNotes",
      created_at      AS "createdAt"`,
    [status || null, adminNotes !== undefined ? adminNotes : null, booking_id],
  );

  if (result.rows.length === 0) throw new AppError("Booking not found", 404);
  return result.rows[0];
}
