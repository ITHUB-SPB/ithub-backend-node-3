import { Router, type Request, type Response, type NextFunction } from "express"
import * as z from 'zod'

import { productsRepository } from "../repository/products.repository.js"
import { formatSuccess } from "../middleware/format-result.js"
import {
    getProductsInputSchema,
    getProductsWithMetaOutputSchema,
    getProductOutputSchema,
    createProductInputSchema,
    updateProductInputSchema,
} from '../schemas/products.schema.js'
import { uploadProductImage } from "../middleware/upload.js"
import type { ErrorWithCode } from "../types.js"

export const productsRouter = Router()

function fileToUrl(request: Request): string | null {
    if (!request.file) return null
    return `/static/${request.file.filename}`
}

productsRouter.get('/', async (request: Request, response: Response) => {
    const input = z.parse(getProductsInputSchema, { query: request.query })
    const { data, meta } = await productsRepository.getAll(input)
    const responseData = getProductsWithMetaOutputSchema.parse({ data, meta })
    formatSuccess(response, responseData, "200")
})

productsRouter.get('/:id', async (request: Request, response: Response) => {
    const id = z.coerce.number().positive().int().parse(request.params['id'])
    const product = await productsRepository.getOne(id)
    formatSuccess(response, { product: getProductOutputSchema.parse(product) }, "200")
})

productsRouter.post(
    '/',
    uploadProductImage,
    async (request: Request, response: Response) => {
        const imageUrl = fileToUrl(request)
        const body = {
            ...request.body,
            ...(imageUrl ? { imageUrl } : {}),
        }

        const input = z.parse(createProductInputSchema, {
            body,
            headers: request.headers,
        })

        const created = await productsRepository.add(input)
        formatSuccess(response, { product: getProductOutputSchema.parse(created) }, "201")
    },
)

productsRouter.patch(
    '/:id',
    uploadProductImage,
    async (request: Request, response: Response) => {
        const imageUrl = fileToUrl(request)
        const body = {
            ...request.body,
            ...(imageUrl ? { imageUrl } : {}),
        }

        const input = z.parse(updateProductInputSchema, {
            params: request.params,
            body,
            headers: request.headers,
        })

        const updated = await productsRepository.update(input.params.id, input)
        formatSuccess(response, { product: getProductOutputSchema.parse(updated) }, "200")
    },
)

productsRouter.use((error: ErrorWithCode, _req: Request, _res: Response, next: NextFunction) => {
    if (error.name === 'MulterError') {
        error.code = "400"
    }
    next(error)
})