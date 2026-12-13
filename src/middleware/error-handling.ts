import type { Request, Response, NextFunction } from "express"
import { treeifyError, ZodError } from "zod"
import type { ErrorWithCode } from "../types.js"
import { formatError } from "./format-result.js"

export default function (error: ErrorWithCode, _: Request, response: Response, _next: NextFunction): void {
    console.error(error)

    if (response.headersSent) return;

    if (error instanceof ZodError) {
        formatError(response, "Ошибка валидации", 422, treeifyError(error))
        return
    }

    if (process.env['DEBUG']) {
        console.error(error.stack)
    }

    const code = error.code ? Number(error.code) : 400;
    formatError(response, error.message, code)
}