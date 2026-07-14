import { pool } from "../../db/connection.js";
import AppError from "../utils/AppError.js";

// Aggregate store metrics for the dashboard overview cards
export async function getDashboardStats() {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM orders)                            AS total_orders,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders)      AS total_revenue,
      (SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER')     AS total_customers,
      (SELECT COUNT(*) FROM products)                          AS total_products,
      (SELECT COUNT(*) FROM products WHERE is_active = true)   AS active_products,
      (SELECT COUNT(*) FROM products WHERE stock_quantity = 0) AS out_of_stock
  `);

  const s = result.rows[0];

  // Counts/sums come back from pg as strings — cast to numbers for the frontend
  return {
    totalRevenue: Number(s.total_revenue),
    totalOrders: Number(s.total_orders),
    totalCustomers: Number(s.total_customers),
    totalProducts: Number(s.total_products),
    activeProducts: Number(s.active_products),
    outOfStock: Number(s.out_of_stock),
  };
}

// Revenue grouped by month for the last 6 months (for the dashboard chart)
export async function getRevenueByMonth() {
  const result = await pool.query(`
    SELECT
      TO_CHAR(DATE_TRUNC('month', created_at), 'Mon') AS name,
      SUM(total_amount) AS revenue
    FROM orders
    WHERE created_at >= DATE_TRUNC('month', NOW()) - INTERVAL '6 months'
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at)
  `);

  return result.rows.map((r) => ({
    name: r.name,
    revenue: Number(r.revenue),
  }));
}

// Paginated list of all users with their order counts
export async function getAllUsers(page = 1, limit = 20) {
  const offset = (page - 1) * limit;

  const result = await pool.query(
    `SELECT
      id,
      first_name AS "firstName",
      last_name  AS "lastName",
      email,
      role,
      is_active  AS "isActive",
      created_at AS "createdAt",
      (SELECT COUNT(*) FROM orders WHERE user_id = users.id) AS "orderCount"
    FROM users
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2`,
    [limit, offset],
  );

  const count = await pool.query(`SELECT COUNT(*) FROM users`);
  const total = Number(count.rows[0].count);

  return {
    users: result.rows.map((u) => ({ ...u, orderCount: Number(u.orderCount) })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

// Activate / deactivate a user account
export async function updateUserStatus(user_id, is_active) {
  const result = await pool.query(
    `UPDATE users
    SET is_active = $1, updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING
      id,
      first_name AS "firstName",
      last_name  AS "lastName",
      email,
      role,
      is_active  AS "isActive"`,
    [is_active, user_id],
  );

  if (result.rows.length === 0) throw new AppError("User not found", 404);
  return result.rows[0];
}
