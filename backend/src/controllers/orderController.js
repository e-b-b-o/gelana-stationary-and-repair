import { userCheckout, getUserOrders } from "../services/orderService.js";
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
