import {
  userCheckout,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} from "../services/orderService.js";
import catchAsync from "../utils/catchAsync.js";

export const checkout = catchAsync(async (req, res, next) => {
  const id = req.user.id;
  const { addressId } = req.body;

  const order = await userCheckout(id, addressId);

  res.status(201).json({
    status: "success",
    data: order,
  });
});

export const getOrders = catchAsync(async (req, res, next) => {
  const id = req.user.id;
  const orders = await getUserOrders(id);

  res.status(200).json({
    status: "success",
    data: orders,
  });
});

// GET /api/orders/admin  — admin sees all orders (optional ?status= filter)
export const adminGetOrders = catchAsync(async (req, res, next) => {
  const { status } = req.query;
  const orders = await getAllOrders(status || null);

  res.status(200).json({
    status: "success",
    data: orders,
  });
});

// PATCH /api/orders/admin/:id/status  — admin updates an order's status
export const adminUpdateOrderStatus = catchAsync(async (req, res, next) => {
  const order = await updateOrderStatus(req.params.id, req.body.status);

  res.status(200).json({
    status: "success",
    data: order,
  });
});
