import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/apiResponse";
import { env } from "../config/env";

export interface CustomError extends Error {
  statusCode?: number;
  errors?: unknown;
}

export const errorHandler = (
  err: CustomError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  const errors = env.NODE_ENV === "development" ? err.stack || err.errors : err.errors;

  console.error(`[Error Handler] ${statusCode} - ${message}`, err.stack);

  return sendError(res, message, statusCode, errors);
};
