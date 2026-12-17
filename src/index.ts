import path from 'node:path'
import fs from 'node:fs'
import express from 'express'
import * as z from "zod"
import { ru } from "zod/locales"

import { productsRouter } from './routes/products.js'
import { logger, errorHandler } from './middleware/index.js'
import type { ErrorWithCode } from './types.js'

z.config(ru())

const UPLOAD_DIR = path.join(import.meta.dirname, '..', 'assets', 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/static', express.static(UPLOAD_DIR))

app.use(logger)

app.use('/api/products', productsRouter)

app.use((_request: express.Request, _response: express.Response, next: express.NextFunction) => {
    const error = new Error('Ресурс не найден') as ErrorWithCode
    error.code = "404"
    next(error)
})

app.use(errorHandler)

app.listen(3000)