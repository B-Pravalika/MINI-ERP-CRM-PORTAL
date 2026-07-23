import { Request, Response, NextFunction } from "express";
import { UserRole } from "../types/auth.types";
import { sendError } from "../utils/apiResponse";

export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): Response | void => {
    if (!req.user) {
      return sendError(res, "Unauthorized: Authentication required", 401);
    }

    const userRoleUpper = req.user.role ? req.user.role.toString().toUpperCase() : "";
    const allowedUpper = allowedRoles.map((r) => r.toString().toUpperCase());

    // ADMIN always has full access
    if (userRoleUpper === "ADMIN" || allowedUpper.includes(userRoleUpper)) {
      return next();
    }

    return sendError(
      res,
      `Forbidden: Access denied for role '${req.user.role}'. Required role: [${allowedRoles.join(", ")}]`,
      403
    );
  };
};
