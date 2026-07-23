import { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";
import { sendError } from "../utils/apiResponse";

export const authenticateJWT = (
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendError(res, "Access Denied: Missing or malformed Authorization token header", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = authService.verifyToken(token);
    req.user = payload;
    next();
  } catch (error: any) {
    return sendError(res, "Access Denied: Invalid or expired JWT token", 401, error.message);
  }
};
