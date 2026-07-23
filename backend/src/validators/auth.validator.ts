import { body, validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/apiResponse";

export const validate = (req: Request, res: Response, next: NextFunction): Response | void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, "Validation Error", 400, errors.array());
  }
  next();
};

export const registerValidationRules = [
  body("email")
    .isEmail()
    .withMessage("Must be a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("full_name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required"),
  body("role")
    .optional()
    .isIn(["Admin", "Sales", "Warehouse", "Accounts", "ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS", "SALES_MANAGER", "INVENTORY_MANAGER", "STAFF"])
    .withMessage("Role must be one of: Admin, Sales, Warehouse, Accounts"),
  body("phone")
    .optional()
    .isString(),
  validate,
];

export const loginValidationRules = [
  body("email")
    .isEmail()
    .withMessage("Must be a valid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password is required"),
  validate,
];
