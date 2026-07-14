import express from "express";

import {
  getProducts,
  adminGetProducts,
  getProduct,
  createNewProduct,
  updateExistingProduct,
  removeProduct,
  patchProductStatus,
  adminGetLowStock,
} from "../controllers/productController.js";

import AppError from "../utils/AppError.js";
import validationMiddleware from "../middleware/validationMiddleware.js";

import {
  createProductSchema,
  updateProductSchema,
} from "../validation/product.schema.js";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/restrictTo.js";

const router = express.Router();

// ADMIN routes — must come before /:id to avoid conflicts
router.get("/admin", protect, restrictTo("ADMIN"), adminGetProducts);
router.get("/admin/low-stock", protect, restrictTo("ADMIN"), adminGetLowStock);
router.patch(
  "/admin/:id/status",
  protect,
  restrictTo("ADMIN"),
  patchProductStatus,
);

router
  .route("/")
  .get(getProducts)
  .post(
    protect,
    restrictTo("ADMIN"),
    validationMiddleware(createProductSchema),
    createNewProduct,
  );

router
  .route("/:id")
  .get(getProduct)
  .patch(
    protect,
    restrictTo("ADMIN"),
    validationMiddleware(updateProductSchema),
    updateExistingProduct,
  )
  .delete(protect, restrictTo("ADMIN"), removeProduct);

export default router;
