import express from 'express'
import { z } from 'zod'
import { ru } from 'zod/locales'
import { productsRouter } from './routes/products.js'
import logger from './middleware/logging.js'
import errorHandler, { ApiError } from './middleware/error-handling.js'

z.config(ru())
const app = express()

app.use(logger)
app.use('/static', express.static('assets/uploads'))
app.use('/api/products', productsRouter)
app.use((_req, _res, next) => next(new ApiError(404, 'Ресурс не найден')))
app.use(errorHandler)

app.listen(Number(process.env['PORT'] ?? 3000))
