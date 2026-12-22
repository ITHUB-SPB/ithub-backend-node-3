import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { treeifyError } from "zod";
import type { ErrorWithCode } from "../types.js";

export default function errorHandler(
  error: ErrorWithCode,
  _request: Request,
  response: Response,
  _next: NextFunction,
): void {
  console.error(error);

  if (error instanceof ZodError) {
    response.status(422).json({
      success: false,
      error: treeifyError(error),
    });
    return;
  }

  if (process.env["DEBUG"]) {
    console.error(error.stack);
  }

  response.status(Number(error.code ?? "500")).json({
    success: false,
    error: error.message,
  });
}