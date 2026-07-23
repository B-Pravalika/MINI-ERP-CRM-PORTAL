import { Router } from "express";
import { inventoryController } from "../controllers/inventory.controller";
import {
  stockInValidationRules,
  stockOutValidationRules,
  stockHistoryQueryValidationRules,
} from "../validators/inventory.validator";
import { authenticateJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/rbac.middleware";

const router = Router();

// Protect all inventory endpoints with JWT authentication
router.use(authenticateJWT);

router.post(
  "/stock-in",
  authorizeRoles("ADMIN", "WAREHOUSE", "INVENTORY_MANAGER"),
  stockInValidationRules,
  inventoryController.stockIn
);

router.post(
  "/stock-out",
  authorizeRoles("ADMIN", "WAREHOUSE", "INVENTORY_MANAGER", "SALES", "SALES_MANAGER"),
  stockOutValidationRules,
  inventoryController.stockOut
);

router.get("/history", stockHistoryQueryValidationRules, inventoryController.getHistory);
router.get("/low-stock", inventoryController.getLowStockAlerts);

export default router;
