import express from "express";
import {
  getProductImages,
  addProductImage,
  updateImage,
  deleteImage
} from "../controllers/productImageController.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { uploadProductImage } from "../middleware/uploadMiddleware.js";
import {
  createProductImageSchema,
  updateProductImageSchema
} from "../validation/productImage.schema.js";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/restrictTo.js";

// mergeParams: true allows us to access productId from the parent router
const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(getProductImages)
  .post(protect, restrictTo("ADMIN"), uploadProductImage.single('image'), validationMiddleware(createProductImageSchema), addProductImage);

router
  .route("/:id")
  .patch(protect, restrictTo("ADMIN"), validationMiddleware(updateProductImageSchema), updateImage)
  .delete(protect, restrictTo("ADMIN"), deleteImage);

export default router;
