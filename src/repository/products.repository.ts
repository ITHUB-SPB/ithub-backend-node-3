import * as z from 'zod'
import { prisma } from '../prisma.js'
import { ProductsRepository } from "./abstract.js";
import { productSchema, createProductInputSchema, getProductOutputSchema, getProductsInputSchema, getProductsWithMetaOutputSchema, updateProductInputSchema } from '../schemas/products.schema.js'
import type { ErrorWithCode } from '../types.js';

type Product = z.output<typeof productSchema>

class ProductsRepositorySqlite extends ProductsRepository<false> {
    override async add(record: z.output<typeof createProductInputSchema>): Promise<z.output<typeof getProductOutputSchema>> {
        return await prisma.product.create({
            data: {
                name: record.body.name,
                price: record.body.price,
                category: record.body.category,
                description: record.body.description ?? null,
                imageUrl: record.body.imageUrl ?? null,
                accountEmail: record.headers['authorization'] as string,
            },
        }) as unknown as Product
    }

    override async getAll(input: z.output<typeof getProductsInputSchema>): Promise<z.output<typeof getProductsWithMetaOutputSchema>> {
        const { category, minPrice, maxPrice, page, limit } = input.query;

        const where = {
            ...(category ? { category } : {}),
            ...(minPrice !== undefined || maxPrice !== undefined
                ? {
                    price: {
                        ...(minPrice !== undefined ? { gte: minPrice } : {}),
                        ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
                    },
                }
                : {}),
        };

        const total = await prisma.product.count({ where });
        const pages = Math.ceil(total / limit);

        const data = await prisma.product.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { createdAt: 'desc' },
        });

        return {
            data: data as unknown as Product[],
            meta: { total, page, limit, pages },
        };
    }

    override async getOne(id: number | string): Promise<z.output<typeof getProductOutputSchema> | undefined> {
        const product = await prisma.product.findUnique({
            where: { id: Number(id) },
        });

        if (!product) return undefined;
        return product as unknown as Product;
    }

    override async update(id: number | string, newRecord: z.output<typeof updateProductInputSchema>): Promise<z.output<typeof getProductOutputSchema>> {
        const existing = await prisma.product.findUnique({ where: { id: Number(id) } });
        if (!existing) throw new Error('Product not found');

        if (existing.accountEmail !== newRecord.headers['authorization']) {
            const error = new Error('Forbidden') as ErrorWithCode;
            error.code = '403';
            throw error;
        }

        const updateData: Record<string, string | number | null> = {};
        const { name, price, category, description, imageUrl } = newRecord.body;
        
        if (name !== undefined) updateData['name'] = name;
        if (price !== undefined) updateData['price'] = price;
        if (category !== undefined) updateData['category'] = category;
        if (description !== undefined) updateData['description'] = description;
        if (imageUrl !== undefined) updateData['imageUrl'] = imageUrl;

        return await prisma.product.update({
            where: { id: Number(id) },
            data: updateData,
        }) as unknown as Product;
    }

    override async delete(id: number | string): Promise<void> {
        await prisma.product.delete({
            where: { id: Number(id) },
        });
    }
}

class ProductsRepositoryMemory extends ProductsRepository<true> {
    private products: Product[] = [];

    override getAll(input: z.output<typeof getProductsInputSchema>): z.output<typeof getProductsWithMetaOutputSchema> {
        const { category, minPrice, maxPrice, page, limit } = input.query;

        const filteredData = this.products.filter((product) => {
            if (category && product.category !== category) return false;
            if (minPrice !== undefined && product.price < minPrice) return false;
            if (maxPrice !== undefined && product.price > maxPrice) return false;
            return true;
        });

        const total = filteredData.length;
        const paginatedData = filteredData.slice((page - 1) * limit, page * limit);

        return {
            data: paginatedData,
            meta: { total, page, limit, pages: Math.ceil(total / limit) }
        };
    }

    override getOne(id: number | string): Product | undefined {
        return this.products.find(product => product.id === Number(id));
    }

    override add(record: z.output<typeof createProductInputSchema>): Product {
        const lastId = this.products.at(-1)?.id ?? 0;
        const newProduct: Product = {
            id: lastId + 1,
            name: record.body.name,
            price: record.body.price,
            category: record.body.category,
            description: record.body.description ?? null,
            imageUrl: record.body.imageUrl ?? null,
            archived: false,
            accountEmail: record.headers['authorization'] as string,
            createdAt: new Date(),
        };
        this.products.push(newProduct);
        return newProduct;
    }

    override update(id: number | string, newRecord: z.output<typeof updateProductInputSchema>): Product {
        const index = this.products.findIndex(p => p.id === Number(id));
        if (index === -1) throw new Error('Record not found');
        const existing = this.products[index]!;
        if (existing.accountEmail !== newRecord.headers['authorization']) {
            const error = new Error('Forbidden') as ErrorWithCode;
            error.code = '403';
            throw error;
        }

        const updated: Product = {
            ...existing,
            ...(newRecord.body.name ? { name: newRecord.body.name } : {}),
            ...(newRecord.body.price ? { price: newRecord.body.price } : {}),
            ...(newRecord.body.category ? { category: newRecord.body.category } : {}),
            ...(newRecord.body.description !== undefined ? { description: newRecord.body.description } : {}),
            ...(newRecord.body.imageUrl !== undefined ? { imageUrl: newRecord.body.imageUrl } : {}),
        };
        this.products[index] = updated;
        return updated;
    }

    override delete(id: number | string): void {
        const index = this.products.findIndex(p => p.id === Number(id));
        if (index === -1) throw new Error('Record not found');
        this.products.splice(index, 1);
    }
}

export const productsRepository = !process.env['DATABASE_URL'] 
    ? new ProductsRepositoryMemory() 
    : new ProductsRepositorySqlite();