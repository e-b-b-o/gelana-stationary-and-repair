import { pool } from "../../db/connection.js";
import AppError from "../utils/AppError.js";

export async function userCheckout(user_id, address_id) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const cartResults = await client.query(
      `
        SELECT ci.product_id, 
        ci.quantity, 
        p.price, 
        p.stock_quantity, 
        p.name
        FROM carts c 
        JOIN cart_items ci 
        ON c.id = ci.cart_id
       JOIN products p 
       ON ci.product_id = p.id 
       WHERE c.user_id = $1`,
      [user_id]
    );

    if (cartResults.rows.length === 0) throw new AppError("Cart is empty", 400);

    for (const item of cartResults.rows) {
      if (item.stock_quantity < item.quantity) {
        throw new AppError(
          `"${item.name}" only has ${item.stock_quantity} left`,
          400
        );
      }
    }

    const totalAmount = cartResults.rows.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const orderResult = await client.query(
      `
        INSERT INTO orders(user_id , address_id ,total_amount)
        VALUES($1,$2,$3)
        RETURNING *`,
      [user_id, address_id, totalAmount]
    );
    const order = orderResult.rows[0];

    for (const item of cartResults.rows) {
      await client.query(
        `INSERT INTO order_items(order_id, product_id, quantity, price_at_purchase) VALUES($1, $2, $3, $4)`,
        [order.id, item.product_id, item.quantity, item.price]
      );
      await client.query(
        `UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    const cart = await client.query(
      `
        SELECT id FROM carts WHERE user_id = $1`,
      [user_id]
    );

    if (cart.rows.length > 0) {
      await client.query(
        `
          DELETE FROM cart_items WHERE cart_id = $1`,
        [cart.rows[0].id]
      );
    }

    await client.query("COMMIT");
    return order;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function getUserOrders(user_id) {
  const query = `
    SELECT
      o.id,
      o.created_at,
      o.order_status as status,
      o.total_amount,
      a.address, a.city, a.postal_code, a.country,
      COALESCE(
        json_agg(
          json_build_object(
            'product_id', oi.product_id,
            'name', p.name,
            'image_url', p.thumbnail_url,
            'quantity', oi.quantity,
            'price', oi.price_at_purchase
          )
        ) FILTER (WHERE oi.product_id IS NOT NULL), '[]'
      ) as items
    FROM orders o
    LEFT JOIN addresses a ON o.address_id = a.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE o.user_id = $1
    GROUP BY o.id, a.id
    ORDER BY o.created_at DESC
  `;
  const result = await pool.query(query, [user_id]);
  return result.rows;
}

// ADMIN: all orders with customer info, optionally filtered by status
export async function getAllOrders(status) {
  const conditions = [];
  const values = [];

  if (status) {
    conditions.push(`o.order_status = $${values.length + 1}`);
    values.push(status);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT
      o.id,
      o.created_at   AS "createdAt",
      o.order_status AS status,
      o.total_amount AS "totalAmount",
      u.first_name   AS "firstName",
      u.last_name    AS "lastName",
      u.email,
      COALESCE(SUM(oi.quantity), 0)::int AS "itemCount"
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    ${where}
    GROUP BY o.id, u.id
    ORDER BY o.created_at DESC`,
    values,
  );

  return result.rows;
}

// ADMIN: update an order's status
export async function updateOrderStatus(order_id, status) {
  const result = await pool.query(
    `UPDATE orders
    SET order_status = $1
    WHERE id = $2
    RETURNING id, order_status AS status`,
    [status, order_id],
  );

  if (result.rows.length === 0) throw new AppError("Order not found", 404);
  return result.rows[0];
}
