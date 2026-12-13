import { type Response } from "express"

export function formatSuccess(
    response: Response,
    data: unknown,
    code: number = 200
) {
    response.status(code).json({
        success: true,
        data
    })
}

export function formatError(
    response: Response,
    message: string,
    code: number = 400,
    details: object = {}
) {
    response.status(code).json({
        success: false,
        error: message,
        details
    })
}