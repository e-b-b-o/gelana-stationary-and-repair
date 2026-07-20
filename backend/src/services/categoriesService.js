import { pool } from "../../db/connection.js";
import AppError from "../utils/AppError.js";

export async function getAllCategories(locale = 'en') {
  const result = await pool.query(
    `
    SELECT
      c.id,
      COALESCE(ct.name, c.name) AS name,
      c.created_at,
      COUNT(p.id)::int AS item_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    LEFT JOIN category_translations ct ON c.id = ct.category_id AND ct.locale = $1
    GROUP BY c.id, ct.name
    ORDER BY name
  `,
    [locale]
  );
  return result.rows;
}

export async function getCategoryById(id, locale = 'en') {
  const result = await pool.query(
    `
    SELECT 
      c.id, 
      COALESCE(ct.name, c.name) AS name, 
      c.created_at 
    FROM categories c 
    LEFT JOIN category_translations ct ON c.id = ct.category_id AND ct.locale = $2
    WHERE c.id = $1
    `, 
    [id, locale]
  );
  return result.rows[0];
}

export async function createNewCategory(categoryData) {
  const { name } = categoryData;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `INSERT INTO categories (name) VALUES ($1) RETURNING *`,
      [name]
    );
    const newCat = result.rows[0];

    await client.query(
      `INSERT INTO category_translations (category_id, locale, name) VALUES ($1, 'en', $2)`,
      [newCat.id, name]
    );

    await client.query("COMMIT");
    return newCat;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateExistingCategory(id, categoryData) {
  const { name } = categoryData;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `UPDATE categories SET name = $1 WHERE id = $2 RETURNING *`,
      [name, id]
    );
    const updatedCat = result.rows[0];

    if (updatedCat) {
      await client.query(
        `INSERT INTO category_translations (category_id, locale, name)
         VALUES ($1, 'en', $2)
         ON CONFLICT (category_id, locale)
         DO UPDATE SET name = EXCLUDED.name`,
        [id, name]
      );
    }

    await client.query("COMMIT");
    return updatedCat;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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
