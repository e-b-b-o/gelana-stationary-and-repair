import { z } from "zod";

const VALID_SERVICE_TYPES = [
  "Hardware Repair",
  "Software Repair",
  "Screen Replacement",
  "Cleaning & Maintenance",
  "Diagnosis",
  "Battery Replacement",
  "Keyboard Replacement",
];

const VALID_STATUSES = [
  "pending",
  "reviewed",
  "in_progress",
  "completed",
  "cancelled",
];

export const createBookingSchema = z.object({
  deviceType: z.string().min(2).max(50),
  deviceBrand: z.string().min(2).max(100),
  deviceModel: z.string().max(100).optional(),
  serviceType: z.enum(VALID_SERVICE_TYPES, {
    errorMap: () => ({ message: "Invalid service type" }),
  }),
  problemDescription: z.string().min(10).max(1000),
  preferredDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date",
  }),
});

export const adminUpdateBookingSchema = z
  .object({
    status: z.enum(VALID_STATUSES, {
      errorMap: () => ({ message: "Invalid status" }),
    }).optional(),
    adminNotes: z.string().max(2000).optional(),
  })
  .refine((data) => data.status !== undefined || data.adminNotes !== undefined, {
    message: "Provide a status or admin notes to update",
  });
