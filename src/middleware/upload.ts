import multer from "multer"
import path from "node:path"
import fs from "node:fs"
import crypto from "node:crypto"
import type { Request } from "express"
import type { ErrorWithCode } from "../types.js"

const ALLOWED_MIME = new Set(["image/jpeg", "image/png"])
const MAX_SIZE = 2 * 1024 * 1024 // 2 MB

const UPLOAD_DIR = path.join(import.meta.dirname, '..', '..', 'assets', 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
        const ext = file.mimetype === "image/png" ? ".png" : ".jpg"
        cb(null, `${crypto.randomUUID()}${ext}`)
    },
})

export const uploadProductImage = multer({
    storage,
    limits: { fileSize: MAX_SIZE },
    fileFilter: (_req: Request, file, cb) => {
        if (!ALLOWED_MIME.has(file.mimetype)) {
            const error = new Error("Допустимы только JPEG и PNG") as ErrorWithCode
            error.code = "400"
            cb(error)
            return
        }
        cb(null, true)
    },
}).single("image")