import { z } from "zod";

export const updateUserStatusSchema = z.object({
  isActive: z.boolean({
    errorMap: () => ({ message: "isActive must be true or false" }),
  }),
});
