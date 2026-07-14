import { pool } from "../../db/connection.js";
import AppError from "../utils/AppError.js";

// Recalculate the product's average rating from its reviews
async function refreshProductRating(product_id) {
  await pool.query(
    `UPDATE products
    SET rating = COALESCE(
      (SELECT AVG(rating)::numeric(2,1) FROM reviews WHERE product_id = $1),
      0
    )
    WHERE id = $1`,
    [product_id],
  );
}

// PUBLIC: all reviews for a product, newest first
export async function getProductReviews(product_id) {
  const result = await pool.query(
    `SELECT
      r.id,
      r.user_id    AS "userId",
      u.first_name AS "firstName",
      u.last_name  AS "lastName",
      r.rating,
      r.comment,
      r.created_at AS "createdAt"
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.product_id = $1
    ORDER BY r.created_at DESC`,
    [product_id],
  );

  return result.rows;
}

// USER: create a review (only for delivered purchases, one per product)
export async function createReview(user_id, product_id, reviewData) {
  const { rating, comment } = reviewData;

  // Only buyers with a delivered order can review
  const purchased = await pool.query(
    `SELECT 1
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.user_id = $1 AND oi.product_id = $2 AND o.order_status = 'delivered'`,
    [user_id, product_id],
  );

  if (purchased.rows.length === 0) {
    throw new AppError("You can only review products you have purchased", 403);
  }

  const existing = await pool.query(
    `SELECT 1 FROM reviews WHERE user_id = $1 AND product_id = $2`,
    [user_id, product_id],
  );

  if (existing.rows.length > 0) {
    throw new AppError("You already reviewed this product", 400);
  }

  const result = await pool.query(
    `INSERT INTO reviews (user_id, product_id, rating, comment)
    VALUES ($1, $2, $3, $4)
    RETURNING
      id,
      user_id    AS "userId",
      rating,
      comment,
      created_at AS "createdAt"`,
    [user_id, product_id, rating, comment || null],
  );

  await refreshProductRating(product_id);

  return result.rows[0];
}

// USER: delete their own review (admins can delete any)
export async function deleteReview(user_id, role, review_id) {
  const existing = await pool.query(
    `SELECT id, user_id, product_id FROM reviews WHERE id = $1`,
    [review_id],
  );

  if (existing.rows.length === 0) throw new AppError("Review not found", 404);

  const review = existing.rows[0];
  if (review.user_id !== user_id && role !== "ADMIN") {
    throw new AppError("You can only delete your own reviews", 403);
  }

  await pool.query(`DELETE FROM reviews WHERE id = $1`, [review_id]);

  await refreshProductRating(review.product_id);
}
