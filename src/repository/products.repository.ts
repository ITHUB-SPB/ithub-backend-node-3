import type { z } from 'zod'
import type { Prisma } from '../../generated/prisma/client.js'
import type { getManyProductsInputSchema } from '../schemas/products.schema.js'
import { prisma } from '../prisma.js'

type Filters = z.output<typeof getManyProductsInputSchema>['query']

export async function listProducts({ category, minPrice, maxPrice, page, limit }: Filters) {
  const where: Prisma.ProductWhereInput = { price: { gte: minPrice, lte: maxPrice } }
  if (category) where.category = category

  const [data, total] = await prisma.$transaction([
    prisma.product.findMany({ where, orderBy: { id: 'asc' }, skip: (page - 1) * limit, take: limit }),
    prisma.product.count({ where })
  ])

  return { data, meta: { total, page, limit, pages: Math.ceil(total / limit) } }
}

export function getProduct(id: number) {
  return prisma.product.findUniqueOrThrow({ where: { id } })
}
