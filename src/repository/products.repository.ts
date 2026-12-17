import * as z from 'zod'
import { prisma } from '../prisma.js'

import { ProductsRepository } from "./abstract.js";
import {
    productSchema,
    createProductInputSchema,
    getProductOutputSchema,
    getProductsInputSchema,
    getProductsWithMetaOutputSchema,
    updateProductInputSchema,
} from '../schemas/products.schema.js'
import { products } from "../data.js";
import type { ErrorWithCode } from "../types.js";

type Product = z.output<typeof productSchema>

function notFound(): never {
    const error = new Error('Товар не найден') as ErrorWithCode
    error.code = "404"
    throw error
}

function forbidden(): never {
    const error = new Error('Нет прав на изменение этого товара') as ErrorWithCode
    error.code = "403"
    throw error
}

class ProductsRepositorySqlite extends ProductsRepository<false> {
    override async add(input: z.output<typeof createProductInputSchema>): Promise<z.output<typeof getProductOutputSchema>> {
        const created = await prisma.product.create({
            data: {
                name: input.body.name,
                price: input.body.price,
                category: input.body.category,
                description: input.body.description ?? null,
                imageUrl: input.body.imageUrl ?? null,
                accountEmail: input.headers.authorization,
            },
        })
        return created
    }

    override async getAll(input: z.output<typeof getProductsInputSchema>): Promise<z.output<typeof getProductsWithMetaOutputSchema>> {
        const { category, minPrice, maxPrice, page, limit } = input.query

        const where = {
            ...(category ? { category } : {}),
            price: { gte: minPrice, lte: maxPrice },
        }

        const [total, data] = await prisma.$transaction([
            prisma.product.count({ where }),
            prisma.product.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
        ])

        return {
            data,
            meta: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit) || 1,
            },
        }
    }

    override async getOne(id: number | string): Promise<z.output<typeof getProductOutputSchema>> {
        const record = await prisma.product.findUnique({ where: { id: Number(id) } })
        if (!record) notFound()
        return record
    }

    override async update(
        id: number | string,
        input: z.output<typeof updateProductInputSchema>,
    ): Promise<z.output<typeof getProductOutputSchema>> {
        const existing = await prisma.product.findUnique({ where: { id: Number(id) } })
        if (!existing) notFound()
        if (existing.accountEmail !== input.headers.authorization) forbidden()

        const data: {
            name?: string
            price?: number
            category?: 'electronics' | 'clothing' | 'food' | 'other'
            description?: string | null
            imageUrl?: string | null
        } = {}

        if (input.body.name !== undefined) data.name = input.body.name
        if (input.body.price !== undefined) data.price = input.body.price
        if (input.body.category !== undefined) data.category = input.body.category
        if (input.body.description !== undefined) data.description = input.body.description
        if (input.body.imageUrl !== undefined) data.imageUrl = input.body.imageUrl

        return prisma.product.update({ where: { id: Number(id) }, data })
    }

    override async delete(id: number | string): Promise<void> {
        try {
            await prisma.product.delete({ where: { id: Number(id) } })
        } catch {
            notFound()
        }
    }
}

class ProductsRepositoryMemory extends ProductsRepository<true> {
    private products: Product[];

    constructor() {
        super()
        this.products = products;
    }

    override getAll(input: z.output<typeof getProductsInputSchema>): z.output<typeof getProductsWithMetaOutputSchema> {
        const filteredData = this.products.filter((product) => {
            if (input.query.category && product.category !== input.query.category) return false
            return product.price >= input.query.minPrice && product.price <= input.query.maxPrice
        })

        const paginatedData = filteredData.slice(
            (input.query.page - 1) * input.query.limit,
            input.query.page * input.query.limit,
        )

        return {
            data: paginatedData,
            meta: {
                total: filteredData.length,
                page: input.query.page,
                limit: input.query.limit,
                pages: Math.ceil(filteredData.length / input.query.limit) || 1,
            },
        }
    }

    override getOne(id: number | string): z.output<typeof getProductOutputSchema> {
        const record = this.products.find(product => product.id === Number(id))
        if (!record) notFound()
        return record
    }

    override add(input: z.output<typeof createProductInputSchema>): z.output<typeof getProductOutputSchema> {
        const lastId = this.products.at(-1)?.id ?? 0
        const record: Product = {
            id: lastId + 1,
            name: input.body.name,
            price: input.body.price,
            category: input.body.category,
            description: input.body.description ?? null,
            imageUrl: input.body.imageUrl ?? null,
            archived: false,
            accountEmail: input.headers.authorization,
            createdAt: new Date(),
        }
        this.products.push(record)
        return record
    }

    override update(
        id: number | string,
        input: z.output<typeof updateProductInputSchema>,
    ): z.output<typeof getProductOutputSchema> {
        const index = this.products.findIndex(p => p.id === Number(id))
        if (index === -1) notFound()
        const current = this.products[index]!
        if (current.accountEmail !== input.headers.authorization) forbidden()

        const updated: Product = {
            ...current,
            ...(input.body.name !== undefined ? { name: input.body.name } : {}),
            ...(input.body.price !== undefined ? { price: input.body.price } : {}),
            ...(input.body.category !== undefined ? { category: input.body.category } : {}),
            ...(input.body.description !== undefined ? { description: input.body.description } : {}),
            ...(input.body.imageUrl !== undefined ? { imageUrl: input.body.imageUrl } : {}),
        }
        this.products[index] = updated
        return updated
    }

    override delete(id: number): void {
        const recordIndex = this.products.findIndex(product => product.id === id)
        if (recordIndex === -1) notFound()
        this.products.splice(recordIndex, 1)
    }
}

export const productsRepository = !process.env['DATABASE_URL']
    ? new ProductsRepositoryMemory()
    : new ProductsRepositorySqlite()