import { pool } from "../../db/connection.js";
import AppError from "../utils/AppError.js";

export async function getAllCategories() {
  const result = await pool.query(`
    SELECT
      c.id,
      c.name,
      c.created_at,
      COUNT(p.id)::int AS item_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name
  `);
  return result.rows;
}

export async function getCategoryById(id) {
  const result = await pool.query(`SELECT * FROM categories WHERE id = $1`, [id]);
  return result.rows[0];
}

export async function createNewCategory(categoryData) {
  const { name } = categoryData;
  const result = await pool.query(
    `INSERT INTO categories (name) VALUES ($1) RETURNING *`,
    [name]
  );
  return result.rows[0];
}

export async function updateExistingCategory(id, categoryData) {
  const { name } = categoryData;
  const result = await pool.query(
    `UPDATE categories SET name = $1 WHERE id = $2 RETURNING *`,
    [name, id]
  );
  return result.rows[0];
}

export async function deleteCategory(id) {
  // Block deletion while products still reference the category —
  // otherwise the FK constraint throws an unhelpful 500.
  const products = await pool.query(
    `SELECT COUNT(*)::int AS count FROM products WHERE category_id = $1`,
    [id]
  );
  if (products.rows[0].count > 0) {
    throw new AppError(
      "Cannot delete a category that still has products. Move or delete its products first.",
      400
    );
  }

  const result = await pool.query(
    `DELETE FROM categories WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
}
