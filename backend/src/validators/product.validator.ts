import { body, param, query } from "express-validator";
import { validate } from "./auth.validator";

export const createProductValidationRules = [
  body("sku")
    .trim()
    .notEmpty()
    .withMessage("Product SKU is required")
    .isLength({ max: 100 }),
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required"),
  body("cost_price")
    .isFloat({ min: 0 })
    .withMessage("Cost price must be a non-negative number"),
  body("selling_price")
    .isFloat({ min: 0 })
    .withMessage("Selling price must be a non-negative number"),
  body("stock_quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Initial stock quantity must be non-negative"),
  body("min_stock_alert")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Minimum stock alert threshold must be non-negative"),
  validate,
];

export const updateProductValidationRules = [
  param("id").isUUID().withMessage("Invalid product UUID parameter"),
  body("name").optional().trim().notEmpty(),
  body("cost_price").optional().isFloat({ min: 0 }),
  body("selling_price").optional().isFloat({ min: 0 }),
  body("min_stock_alert").optional().isInt({ min: 0 }),
  validate,
];

export const getProductByIdValidationRules = [
  param("id").isUUID().withMessage("Invalid product UUID parameter"),
  validate,
];

export const listProductQueryValidationRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("is_low_stock").optional().isBoolean().toBoolean(),
  validate,
];
