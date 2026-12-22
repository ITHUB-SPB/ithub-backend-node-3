import type { Multer } from "multer";

declare global {
  namespace Express {
    interface Request {
      userEmail?: string;
      file?: Multer.File;
    }
  }
}

export {};