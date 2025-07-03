import { z } from "zod";

export const updateStockOutValidator = z.object({
  quantity: z.number().min(1, "Quantity is required"),
});
