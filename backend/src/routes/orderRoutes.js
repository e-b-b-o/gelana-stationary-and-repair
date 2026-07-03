import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { createOrderSchema } from "../validation/order.schema.js";
import { checkout, getOrders } from "../controllers/orderController.js";

const router = express.Router();

router
  .route("/")
  .post(protect, validationMiddleware(createOrderSchema), checkout)
  .get(protect, getOrders);

export default router;
