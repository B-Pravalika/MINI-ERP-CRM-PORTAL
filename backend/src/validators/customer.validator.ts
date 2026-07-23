import { body, param, query } from "express-validator";
import { validate } from "./auth.validator";

export const createCustomerValidationRules = [
  body("customer_name")
    .optional()
    .trim()
    .notEmpty(),
  body("business_name")
    .optional()
    .trim()
    .notEmpty(),
  body("company_name")
    .optional()
    .trim()
    .notEmpty(),
  body("mobile_number")
    .optional()
    .trim()
    .notEmpty(),
  body("phone")
    .optional()
    .trim()
    .notEmpty(),
  body("email")
    .optional({ checkFalsy: true })
    .isEmail()
    .withMessage("Invalid email address format"),
  body("customer_type")
    .optional()
    .isIn(["Retail", "Wholesale", "Distributor"]),
  body("credit_limit")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Credit limit must be a positive number"),
  body("status")
    .optional()
    .isIn(["Lead", "Active", "Inactive", "LEAD", "PROSPECT", "ACTIVE", "INACTIVE"])
    .withMessage("Status must be Lead, Active, or Inactive"),
  validate,
];

export const updateCustomerValidationRules = [
  param("id").notEmpty().withMessage("Invalid customer ID parameter"),
  body("customer_name").optional().trim().notEmpty(),
  body("business_name").optional().trim().notEmpty(),
  body("company_name").optional().trim().notEmpty(),
  body("mobile_number").optional().trim().notEmpty(),
  body("phone").optional().trim().notEmpty(),
  body("email").optional({ checkFalsy: true }).isEmail(),
  body("credit_limit").optional().isFloat({ min: 0 }),
  body("status").optional().isIn(["Lead", "Active", "Inactive", "LEAD", "PROSPECT", "ACTIVE", "INACTIVE"]),
  validate,
];

export const addCustomerNoteValidationRules = [
  param("id").notEmpty().withMessage("Invalid customer ID parameter"),
  body("note")
    .trim()
    .notEmpty()
    .withMessage("Note text content is required"),
  validate,
];

export const getCustomerByIdValidationRules = [
  param("id").notEmpty().withMessage("Invalid customer ID parameter"),
  validate,
];

export const listCustomerQueryValidationRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("status").optional().isIn(["Lead", "Active", "Inactive", "LEAD", "PROSPECT", "ACTIVE", "INACTIVE"]),
  validate,
];
