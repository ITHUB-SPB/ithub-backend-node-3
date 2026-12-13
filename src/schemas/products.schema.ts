import * as z from "zod"
import { metaSchema } from "./common.schema.js"

const categoryEnum = z.enum(['electronics', 'clothing', 'food', 'other'])

export const createProductInputSchema = z.object({
    body: z.object({
        name: z.string().min(2).max(100),
        price: z.coerce.number().positive(),
        category: categoryEnum,
        description: z.string().max(500).optional(),
        imageUrl: z.string().optional(),
    }),
    headers: z.looseObject({
        authorization: z.string().email("Некорректный email в Authorization").optional() 
        // optional(), потому что мы хотим, чтобы если его нет, срабатывала наша проверка прав, а не Zod
    }),
})

export const updateProductInputSchema = z.object({
    body: z.object({
        name: z.string().min(2).max(100).optional(),
        price: z.coerce.number().positive().optional(),
        category: categoryEnum.optional(),
        description: z.string().max(500).optional(),
        imageUrl: z.string().optional(),
    }),
    params: z.object({
        id: z.coerce.number().int().positive()
    }),
    headers: z.looseObject({
        authorization: z.string().email("Некорректный email в Authorization").optional()
    })
})

export const getProductsInputSchema = z.object({
    query: z.object({
        category: categoryEnum.optional(),
        minPrice: z.coerce.number().optional(),
        maxPrice: z.coerce.number().optional(),
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().positive().default(10)
    }),
})

export const productSchema = z.object({
    id: z.number().int().positive(),
    name: z.string().min(2).max(100),
    price: z.number().positive(),
    category: categoryEnum,
    description: z.string().max(500).nullable(),
    imageUrl: z.string().nullable(),
    archived: z.boolean(),
    accountEmail: z.string().email(),
    createdAt: z.date()
})

export const getProductOutputSchema = productSchema

export const getProductsOutputSchema = z.array(productSchema)

export const getProductsWithMetaOutputSchema = z.object({
    data: getProductsOutputSchema,
    meta: metaSchema
})