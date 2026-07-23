import { body, query } from "express-validator";
import { validate } from "./auth.validator";

export const stockInValidationRules = [
  body("product_id")
    .notEmpty()
    .isString()
    .withMessage("Valid product_id is required"),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Stock IN quantity must be a positive integer greater than 0"),
  body("notes")
    .optional()
    .isString(),
  validate,
];

export const stockOutValidationRules = [
  body("product_id")
    .notEmpty()
    .isString()
    .withMessage("Valid product_id is required"),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Stock OUT quantity must be a positive integer greater than 0"),
  body("notes")
    .optional()
    .isString(),
  validate,
];

export const stockHistoryQueryValidationRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("product_id").optional().isString(),
  query("movement_type").optional().isIn(["STOCK_IN", "STOCK_OUT", "TRANSFER", "ADJUSTMENT"]),
  validate,
];
