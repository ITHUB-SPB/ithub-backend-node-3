import * as z from "zod";

export const categorySchema = z.enum(["electronics", "clothing", "food", "other"]);

export const productSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(2).max(100),
  price: z.number().positive(),
  category: categorySchema,
  description: z.string().max(500).optional(),
  imageUrl: z.string().nullable().optional(),
  archived: z.boolean(),
  createdAt: z.coerce.date(),
  accountEmail: z.string().min(3),
});

export const getProductOutputSchema = productSchema;

export const getManyProductsInputSchema = z.object({
  category: categorySchema.optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const getProductsInputSchema = getManyProductsInputSchema;

export const createProductInputSchema = z.object({
  accountEmail: z.string().min(3),
  name: z.string().min(2).max(100),
  price: z.coerce.number().positive(),
  category: categorySchema,
  description: z.string().max(500).optional(),
});

export const updateProductInputSchema = z.object({
  accountEmail: z.string().min(3),
  id: z.coerce.number().int().positive(),
  name: z.string().min(2).max(100).optional(),
  price: z.coerce.number().positive().optional(),
  category: categorySchema.optional(),
  description: z.string().max(500).optional(),
});