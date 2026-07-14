import {
  getDashboardStats,
  getRevenueByMonth,
  getAllUsers,
  updateUserStatus,
} from "../services/adminService.js";
import catchAsync from "../utils/catchAsync.js";

// GET /api/admin/stats  — dashboard overview metrics
export const getStats = catchAsync(async (req, res, next) => {
  const stats = await getDashboardStats();

  res.status(200).json({
    status: "success",
    data: stats,
  });
});

// GET /api/admin/stats/revenue  — monthly revenue for the chart
export const getRevenue = catchAsync(async (req, res, next) => {
  const revenue = await getRevenueByMonth();

  res.status(200).json({
    status: "success",
    data: revenue,
  });
});

// GET /api/admin/users  — paginated user list (optional ?page=)
export const getUsers = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const users = await getAllUsers(page);

  res.status(200).json({
    status: "success",
    data: users,
  });
});

// PATCH /api/admin/users/:id/status  — activate/deactivate a user
export const patchUserStatus = catchAsync(async (req, res, next) => {
  const user = await updateUserStatus(req.params.id, req.body.isActive);

  res.status(200).json({
    status: "success",
    data: user,
  });
});
