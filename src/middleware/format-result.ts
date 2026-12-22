import type { Response } from "express";

type SuccessCode = `2${number}${number}`;
type ErrorCode = `4${number}${number}` | `5${number}${number}`;

export function formatSuccess(
  response: Response,
  data: unknown,
  code: SuccessCode = "200",
): void {
  response.status(Number(code)).json({ success: true, data });
}

export function formatError(
  response: Response,
  message: string,
  code: ErrorCode = "500",
  details?: object,
): void {
  response.status(Number(code)).json({
    success: false,
    error: details ? { message, details } : { message },
  });
}