import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/apiResponse";

export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  return sendError(
    res,
    `Route Not Found: [${req.method}] ${req.originalUrl}`,
    404
  );
};
