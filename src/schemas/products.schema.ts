import * as z from "zod"
import { metaSchema } from "./common.schema.js"

export const categorySchema = z.enum(['electronics', 'clothing', 'food', 'other'])

export const productSchema = z.object({
    id: z.number().positive().int(),
    name: z.string().min(2).max(100),
    price: z.number().positive(),
    category: categorySchema,
    description: z.nullable(z.string().max(500)),
    imageUrl: z.nullable(z.string().min(1)),
    archived: z.boolean(),
    accountEmail: z.email(),
    createdAt: z.date(),
})

export const getProductOutputSchema = productSchema

export const getProductsInputSchema = z.object({
    query: z.object({
        category: z.optional(categorySchema),
        minPrice: z.optional(z.coerce.number().positive()).default(-Number.MAX_SAFE_INTEGER),
        maxPrice: z.optional(z.coerce.number().positive()).default(Number.MAX_SAFE_INTEGER),
        page: z.optional(z.coerce.number().positive().int()).default(1),
        limit: z.optional(z.coerce.number().positive().int()).default(10),
    }),
})

export const getProductsOutputSchema = z.array(productSchema)

export const getProductsWithMetaOutputSchema = z.object({
    data: getProductsOutputSchema,
    meta: metaSchema,
})

export const createProductInputSchema = z.object({
    body: z.strictObject({
        name: z.string().min(2).max(100),
        price: z.coerce.number().positive(),
        category: categorySchema,
        description: z.optional(z.string().max(500)),
        imageUrl: z.optional(z.nullable(z.string().min(1))),
    }),
    headers: z.looseObject({
        authorization: z.email(),
    }),
})

export const updateProductInputSchema = z.object({
    params: z.object({
        id: z.coerce.number().positive().int(),
    }),
    body: z.strictObject({
        name: z.optional(z.string().min(2).max(100)),
        price: z.optional(z.coerce.number().positive()),
        category: z.optional(categorySchema),
        description: z.optional(z.string().max(500)),
        imageUrl: z.optional(z.nullable(z.string().min(1))),
    }),
    headers: z.looseObject({
        authorization: z.email(),
    }),
})

export type CreateProductInput = z.output<typeof createProductInputSchema>
export type UpdateProductInput = z.output<typeof updateProductInputSchema>
export type GetProductsInput = z.output<typeof getProductsInputSchema>