import { Router } from "express";
import { challanController } from "../controllers/challan.controller";
import {
  createChallanValidationRules,
  getChallanByIdValidationRules,
  listChallanQueryValidationRules,
} from "../validators/challan.validator";
import { authenticateJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/rbac.middleware";

const router = Router();

// Protect all sales challan routes with JWT authentication
router.use(authenticateJWT);

router.get("/", listChallanQueryValidationRules, challanController.list);
router.get("/:id", getChallanByIdValidationRules, challanController.getById);

// 1. Draft Challan
router.post(
  "/",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  createChallanValidationRules,
  challanController.createDraft
);

// 2. Confirm Challan (Reduces stock, prevents negative stock)
router.post(
  "/:id/confirm",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER", "WAREHOUSE", "INVENTORY_MANAGER"),
  getChallanByIdValidationRules,
  challanController.confirm
);
router.patch(
  "/:id/confirm",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER", "WAREHOUSE", "INVENTORY_MANAGER"),
  getChallanByIdValidationRules,
  challanController.confirm
);

// 3. Cancel Challan (Restores stock if confirmed)
router.post(
  "/:id/cancel",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  getChallanByIdValidationRules,
  challanController.cancel
);
router.patch(
  "/:id/cancel",
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  getChallanByIdValidationRules,
  challanController.cancel
);

export default router;
