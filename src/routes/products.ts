import { Router, type Request, type Response, type NextFunction } from "express"
import multer from 'multer'
import path from 'path'
import fs from 'fs'

import { productsRepository } from "../repository/products.repository.js"
import { formatSuccess, formatError } from "../middleware/format-result.js"
import { 
    getProductsInputSchema, 
    getProductsWithMetaOutputSchema, 
    createProductInputSchema, 
    updateProductInputSchema, 
    getProductOutputSchema 
} from '../schemas/products.schema.js'

export const productsRouter = Router()

const uploadDir = 'assets/uploads'
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, unique + path.extname(file.originalname))
    }
})

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png']
        if (allowed.includes(file.mimetype)) cb(null, true)
        else cb(new Error('Разрешены только JPEG и PNG'))
    }
})

productsRouter.get('/', async (request: Request, response: Response, next: NextFunction) => {
    try {
        const input = getProductsInputSchema.parse({ query: request.query })
        const { data, meta } = await productsRepository.getAll(input)
        const responseData = getProductsWithMetaOutputSchema.parse({ data, meta })
        formatSuccess(response, responseData, 200)
    } catch (error) {
        next(error)
    }
})

productsRouter.get('/:id', async (request: Request, response: Response, next: NextFunction) => {
    try {
        const id = Number(request.params['id'])
        const product = await productsRepository.getOne(id)
        
        if (!product) {
            return formatError(response, "Товар не найден", 404)
        }

        const responseData = getProductOutputSchema.parse(product)
        formatSuccess(response, responseData, 200)
    } catch (error) {
        next(error)
    }
})

productsRouter.post('/', upload.single('image'), async (request: Request, response: Response, next: NextFunction) => {
    try {
        const imageUrl = request.file ? `/static/${request.file.filename}` : undefined;
        
        const inputData = {
            body: {
                ...request.body,
                ...(imageUrl ? { imageUrl } : {})
            },
            headers: {
                authorization: request.headers['authorization'] || undefined
            }
        };

        const input = createProductInputSchema.parse(inputData);
        
        if (!input.headers.authorization) {
            const error = new Error('Authorization header is required');
            (error as any).code = '422';
            throw error;
        }

        const created = await productsRepository.add({
            body: input.body,
            headers: { authorization: input.headers.authorization }
        });
        
        const responseData = getProductOutputSchema.parse(created)
        formatSuccess(response, responseData, 201)
    } catch (error) {
        next(error)
    }
})

productsRouter.patch('/:id', upload.single('image'), async (request: Request, response: Response, next: NextFunction) => {
    try {
        const imageUrl = request.file ? `/static/${request.file.filename}` : undefined;

        const inputData = {
            params: request.params,
            headers: {
                authorization: request.headers['authorization'] || undefined
            },
            body: {
                ...request.body,
                ...(imageUrl ? { imageUrl } : {})
            }
        };

        const input = updateProductInputSchema.parse(inputData);

        if (!input.headers.authorization) {
            const error = new Error('Authorization header is required');
            (error as any).code = '422';
            throw error;
        }

        const updated = await productsRepository.update(input.params.id, {
            body: input.body,
            headers: { authorization: input.headers.authorization },
            params: input.params
        });
        
        const responseData = getProductOutputSchema.parse(updated)
        formatSuccess(response, responseData, 200)
    } catch (error) {
        next(error)
    }
})

productsRouter.delete('/:id', async (request: Request, response: Response, next: NextFunction) => {
    try {
        const id = Number(request.params['id'])
        await productsRepository.delete(id)
        formatSuccess(response, { message: "Товар удален" }, 200)
    } catch (error) {
        next(error)
    }
})