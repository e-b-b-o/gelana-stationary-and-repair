import { pool } from "../../db/connection.js";
import bcrypt from "bcrypt";
import AppError from "../utils/AppError.js";

export async function createUser(userData) {
  const { first_name, last_name, email, password, phone } = userData;

  // NOTE: Password hashing with bcrypt should happen here before inserting
  const password_hash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (first_name, last_name, email, password_hash, phone)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, first_name, last_name, email, phone, role, is_active`,
    [first_name, last_name, email, password_hash, phone],
  );

  return result.rows[0];
}

export async function getUserByEmail(email) {
  const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);
  return result.rows[0];
}

export async function getUserById(id) {
  const result = await pool.query(
    `SELECT id, first_name, last_name, email, phone, profile_image, role, is_active, email_verified, created_at FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function updateUserProfile(user_id, data) {
  const { first_name, last_name, phone } = data;
  const result = await pool.query(
    `
    UPDATE users SET first_name=COALESCE($1,first_name),
    last_name=COALESCE($2,last_name),
    phone=COALESCE($3,phone),
    updated_at = CURRENT_TIMESTAMP
    WHERE id=$4
    RETURNING id,first_name,last_name,email,phone,role`,
    [first_name, last_name, phone, user_id],
  );
  return result.rows[0];
}

export async function changeUserPassword(
  user_id,
  currentPassword,
  newPassword,
) {
  const user = await pool.query(
    `
    SELECT password_hash FROM users WHERE id=$1
    `,
    [user_id],
  );

  const isValid = await bcrypt.compare(
    currentPassword,
    user.rows[0].password_hash,
  );

  if (!isValid) throw new AppError("Current Password is Incorrect", 400);

  const hash = await bcrypt.hash(newPassword, 10);

  await pool.query(
    `
 UPDATE users 
 SET password_hash=$1, updated_at = CURRENT_TIMESTAMP
 WHERE id=$2`,
    [hash, user_id],
  );
}
