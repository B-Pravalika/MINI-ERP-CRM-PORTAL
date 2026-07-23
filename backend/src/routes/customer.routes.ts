import { Router } from "express";
import { customerController } from "../controllers/customer.controller";
import {
  createCustomerValidationRules,
  updateCustomerValidationRules,
  addCustomerNoteValidationRules,
  getCustomerByIdValidationRules,
  listCustomerQueryValidationRules,
} from "../validators/customer.validator";
import { authenticateJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/rbac.middleware";

const router = Router();

// Protect all CRM routes with JWT Authentication
router.use(authenticateJWT);

// Customer CRUD Endpoints
router.get("/", listCustomerQueryValidationRules, customerController.list);
router.get("/:id", getCustomerByIdValidationRules, customerController.getById);

router.post(
  "/",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  createCustomerValidationRules,
  customerController.create
);

router.put(
  "/:id",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  updateCustomerValidationRules,
  customerController.update
);

router.delete(
  "/:id",
  authorizeRoles("ADMIN"),
  getCustomerByIdValidationRules,
  customerController.delete
);

// Customer Follow-up Notes Endpoints
router.post(
  "/:id/notes",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  addCustomerNoteValidationRules,
  customerController.addNote
);

router.get("/:id/notes", getCustomerByIdValidationRules, customerController.getNotes);

export default router;
