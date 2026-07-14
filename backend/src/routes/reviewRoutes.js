import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { createReviewSchema } from "../validation/review.schema.js";
import {
  getReviews,
  postReview,
  removeReview,
} from "../controllers/reviewController.js";

// mergeParams: true allows us to access productId from the parent router
const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(getReviews)
  .post(protect, validationMiddleware(createReviewSchema), postReview);

router.route("/:id").delete(protect, removeReview);

export default router;
