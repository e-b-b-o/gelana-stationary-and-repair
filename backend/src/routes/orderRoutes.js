import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/restrictTo.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import {
  createOrderSchema,
  updateOrderStatusSchema,
} from "../validation/order.schema.js";
import {
  checkout,
  getOrders,
  adminGetOrders,
  adminUpdateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

// ADMIN routes
router.get("/admin", protect, restrictTo("ADMIN"), adminGetOrders);

router.patch(
  "/admin/:id/status",
  protect,
  restrictTo("ADMIN"),
  validationMiddleware(updateOrderStatusSchema),
  adminUpdateOrderStatus,
);

// USER routes
router
  .route("/")
  .post(protect, validationMiddleware(createOrderSchema), checkout)
  .get(protect, getOrders);

export default router;
