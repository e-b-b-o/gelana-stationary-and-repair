import {
  getProductReviews,
  createReview,
  deleteReview,
} from "../services/reviewService.js";
import catchAsync from "../utils/catchAsync.js";

// GET /api/products/:productId/reviews  — public
export const getReviews = catchAsync(async (req, res, next) => {
  const reviews = await getProductReviews(req.params.productId);

  res.status(200).json({
    status: "success",
    data: reviews,
  });
});

// POST /api/products/:productId/reviews  — authenticated buyer
export const postReview = catchAsync(async (req, res, next) => {
  const review = await createReview(req.user.id, req.params.productId, req.body);

  res.status(201).json({
    status: "success",
    data: review,
  });
});

// DELETE /api/products/:productId/reviews/:id  — owner or admin
export const removeReview = catchAsync(async (req, res, next) => {
  await deleteReview(req.user.id, req.user.role, req.params.id);

  res.status(204).send();
});
