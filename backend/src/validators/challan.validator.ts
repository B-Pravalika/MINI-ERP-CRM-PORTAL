import { body, param, query } from "express-validator";
import { validate } from "./auth.validator";

export const createChallanValidationRules = [
  body("customer_id")
    .notEmpty()
    .isString()
    .withMessage("Valid customer_id is required"),
  body("items")
    .isArray({ min: 1 })
    .withMessage("At least one product item is required in the challan"),
  body("items.*.product_id")
    .notEmpty()
    .isString()
    .withMessage("Valid product_id is required for item"),
  body("items.*.quantity")
    .isInt({ min: 1 })
    .withMessage("Item quantity must be a positive integer greater than 0"),
  body("items.*.unit_price")
    .isFloat({ min: 0 })
    .withMessage("Unit price must be non-negative"),
  body("discount_amount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Discount amount must be non-negative"),
  validate,
];

export const updateChallanStatusValidationRules = [
  param("id").notEmpty().isString().withMessage("Invalid challan ID parameter"),
  body("status")
    .isIn(["DRAFT", "CONFIRMED", "ISSUED", "DELIVERED", "CANCELLED"])
    .withMessage("Status must be DRAFT, CONFIRMED, ISSUED, DELIVERED, or CANCELLED"),
  validate,
];

export const getChallanByIdValidationRules = [
  param("id").notEmpty().isString().withMessage("Invalid challan ID parameter"),
  validate,
];

export const listChallanQueryValidationRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("customer_id").optional().isString(),
  query("status").optional().isIn(["DRAFT", "CONFIRMED", "ISSUED", "DELIVERED", "CANCELLED"]),
  validate,
];
