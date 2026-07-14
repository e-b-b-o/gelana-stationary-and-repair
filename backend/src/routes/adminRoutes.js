import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/restrictTo.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { updateUserStatusSchema } from "../validation/admin.schema.js";
import {
  getStats,
  getRevenue,
  getUsers,
  patchUserStatus,
} from "../controllers/adminController.js";

const router = express.Router();

// All admin routes require an authenticated ADMIN
router.use(protect, restrictTo("ADMIN"));

router.get("/stats", getStats);
router.get("/stats/revenue", getRevenue);
router.get("/users", getUsers);
router.patch(
  "/users/:id/status",
  validationMiddleware(updateUserStatusSchema),
  patchUserStatus,
);

export default router;
