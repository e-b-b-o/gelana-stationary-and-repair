import { pool } from "../../db/connection.js";

// Whitelist of sortable columns — never interpolate user input into SQL
const SORT_MAP = {
  price: "p.price",
  name: "p.name",
  rating: "p.rating",
  newest: "p.created_at",
};

export async function getAllProducts({
  page = 1,
  limit = 12,
  search,
  category,
  sort,
  order,
  includeInactive = false,
  locale = 'en',
} = {}) {
  const offset = (page - 1) * limit;
  const conditions = [];
  const params = [locale]; // $1 is locale

  // Public storefront only sees active products; admin sees everything
  if (!includeInactive) {
    conditions.push(`p.is_active = true`);
  }

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`p.name ILIKE $${params.length}`);
  }

  if (category && category !== "all") {
    params.push(category);
    conditions.push(`c.name = $${params.length}`);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sortColumn = SORT_MAP[sort] || "p.created_at";
  const sortOrder = order === "ASC" ? "ASC" : "DESC";

  const countParams = [...params];

  params.push(limit, offset);

  const dataQuery = `
    SELECT
        p.id,
        COALESCE(pt.name, p.name) AS name,
        COALESCE(pt.description, p.description) AS description,
        p.price,
        p.stock_quantity AS stock,
        p.thumbnail_url AS image,
        p.is_active,
        p.rating,
        p.category_id,
        COALESCE(ct.name, c.name) AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN product_translations pt ON p.id = pt.product_id AND pt.locale = $1
    LEFT JOIN category_translations ct ON c.id = ct.category_id AND ct.locale = $1
    ${where}
    ORDER BY ${sortColumn} ${sortOrder}, p.id
    LIMIT $${params.length - 1} OFFSET $${params.length}
  `;

  const countQuery = `
    SELECT COUNT(*)
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN product_translations pt ON p.id = pt.product_id AND pt.locale = $1
    LEFT JOIN category_translations ct ON c.id = ct.category_id AND ct.locale = $1
    ${where}
  `;

  const [data, count] = await Promise.all([
    pool.query(dataQuery, params),
    pool.query(countQuery, countParams),
  ]);

  const total = Number(count.rows[0].count);

  return {
    products: data.rows,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProductById(id, locale = 'en') {
  const result = await pool.query(
    `
    SELECT 
        p.id, 
        COALESCE(pt.name, p.name) AS name, 
        COALESCE(pt.description, p.description) AS description, 
        p.price, 
        p.stock_quantity AS stock, 
        p.thumbnail_url AS image, 
        p.is_active, 
        p.rating,
        p.category_id,
        COALESCE(ct.name, c.name) AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id 
    LEFT JOIN product_translations pt ON p.id = pt.product_id AND pt.locale = $2
    LEFT JOIN category_translations ct ON c.id = ct.category_id AND ct.locale = $2
    WHERE p.id = $1
    `,
    [id, locale]
  );

  return result.rows[0];
}

export async function createProduct(product) {
  const {
    category_id,
    name,
    description,
    price,
    stock_quantity,
    thumbnail_url,
    is_active,
    rating = 0.0,
  } = product;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `INSERT INTO products (
      category_id , name , description , price , stock_quantity , thumbnail_url , is_active, rating) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        category_id,
        name,
        description,
        price,
        stock_quantity,
        thumbnail_url,
        is_active,
        rating,
      ]
    );
    const newProduct = result.rows[0];

    await client.query(
      `INSERT INTO product_translations (product_id, locale, name, description) VALUES ($1, 'en', $2, $3)`,
      [newProduct.id, name, description]
    );

    await client.query("COMMIT");
    return newProduct;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateProduct(id, productData) {
  const {
    category_id,
    name,
    description,
    price,
    stock_quantity,
    thumbnail_url,
    is_active,
    rating,
  } = productData;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `UPDATE products SET 
      category_id = $1,
      name = $2,
      description = $3,
      price =$4,
      stock_quantity = $5,
      thumbnail_url = $6,
      is_active = $7,
      rating = COALESCE($8, rating),
      updated_at =  CURRENT_TIMESTAMP
      WHERE id = $9
      RETURNING *
      `,
      [
        category_id,
        name,
        description,
        price,
        stock_quantity,
        thumbnail_url,
        is_active,
        rating,
        id,
      ]
    );
    const updatedProduct = result.rows[0];

    if (updatedProduct) {
      await client.query(
        `INSERT INTO product_translations (product_id, locale, name, description) 
         VALUES ($1, 'en', $2, $3)
         ON CONFLICT (product_id, locale) 
         DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description`,
        [id, name, description]
      );
    }

    await client.query("COMMIT");
    return updatedProduct;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Soft delete: deactivate instead of DELETE so order_items history stays intact
export async function deleteProduct(id) {
  const result = await pool.query(
    `UPDATE products
    SET is_active = false, updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING *`,
    [id],
  );

  return result.rows[0];
}

// Flip a product between active and inactive
export async function toggleProductStatus(id) {
  const result = await pool.query(
    `UPDATE products
    SET is_active = NOT is_active, updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING
      id,
      name,
      is_active`,
    [id],
  );

  return result.rows[0];
}

// Active products at or below the stock threshold
export async function getLowStockProducts(threshold = 5, locale = 'en') {
  const result = await pool.query(
    `SELECT
      p.id,
      COALESCE(pt.name, p.name) AS name,
      p.stock_quantity AS stock,
      p.thumbnail_url AS image,
      COALESCE(ct.name, c.name) AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN product_translations pt ON p.id = pt.product_id AND pt.locale = $2
    LEFT JOIN category_translations ct ON c.id = ct.category_id AND ct.locale = $2
    WHERE p.stock_quantity <= $1 AND p.is_active = true
    ORDER BY p.stock_quantity ASC`,
    [threshold, locale],
  );

  return result.rows;
}
