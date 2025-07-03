import { z } from "zod";

export const createProductValidator = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  product_kanbans: z.array(z.number()).min(1, "Kanbans is required"),
});
export const updateProductValidator = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  product_kanbans: z.array(z.number()).min(1, "Kanbans is required"),
});
