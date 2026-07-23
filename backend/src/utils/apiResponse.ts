import { Response } from "express";

export interface ApiResponsePayload<T = unknown> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  errors?: unknown;
  meta?: Record<string, unknown>;
}

export const sendSuccess = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode: number = 200,
  meta?: Record<string, unknown>
): Response => {
  const payload: ApiResponsePayload<T> = {
    success: true,
    statusCode,
    message,
    data,
    meta,
  };
  return res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 500,
  errors?: unknown
): Response => {
  const payload: ApiResponsePayload = {
    success: false,
    statusCode,
    message,
    errors,
  };
  return res.status(statusCode).json(payload);
};
