import { prisma } from "../prisma.js";
import type { Category } from "../types.js";

export interface FindManyParams {
  category?: Category;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
}

export const productsRepository = {
  async findMany(params: FindManyParams) {
    const where = {
      ...(params.category ? { category: params.category } : {}),
      ...(params.minPrice !== undefined || params.maxPrice !== undefined
        ? {
            price: {
              ...(params.minPrice !== undefined ? { gte: params.minPrice } : {}),
              ...(params.maxPrice !== undefined ? { lte: params.maxPrice } : {}),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where }),
    ]);

    return { data, total };
  },

  async findById(id: number) {
    return prisma.product.findUnique({ where: { id } });
  },

  async create(data: {
    name: string;
    price: number;
    category: string;
    description?: string;
    imageUrl?: string;
    accountEmail: string;
  }) {
    return prisma.product.create({ data });
  },

  async update(
    id: number,
    data: {
      name?: string;
      price?: number;
      category?: string;
      description?: string;
      imageUrl?: string;
    },
  ) {
    return prisma.product.update({ where: { id }, data });
  },
};