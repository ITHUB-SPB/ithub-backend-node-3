import type { Request, Response, NextFunction } from 'express'

export default function (request: Request, response: Response, next: NextFunction) {
    const startTime = Date.now()

    response.on('finish', () => {
        const duration = Date.now() - startTime
        console.info(`[${request.method}] ${request.url} Status: ${response.statusCode} : ${duration} ms`)
    })

    next()
}