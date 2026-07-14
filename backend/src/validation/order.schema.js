import { z } from "zod";

const VALID_ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const createOrderSchema = z.object({
  addressId: z.number().int().positive("Address ID is required"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(VALID_ORDER_STATUSES, {
    errorMap: () => ({ message: "Invalid order status" }),
  }),
});
