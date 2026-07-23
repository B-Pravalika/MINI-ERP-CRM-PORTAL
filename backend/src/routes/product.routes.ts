import { Router } from "express";
import { productController } from "../controllers/product.controller";
import {
  createProductValidationRules,
  updateProductValidationRules,
  getProductByIdValidationRules,
  listProductQueryValidationRules,
} from "../validators/product.validator";
import { authenticateJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/rbac.middleware";

const router = Router();

// Protect all product endpoints with JWT authentication
router.use(authenticateJWT);

router.get("/", listProductQueryValidationRules, productController.list);
router.get("/:id", getProductByIdValidationRules, productController.getById);

router.post(
  "/",
  authorizeRoles("ADMIN", "WAREHOUSE", "INVENTORY_MANAGER"),
  createProductValidationRules,
  productController.create
);

router.put(
  "/:id",
  authorizeRoles("ADMIN", "WAREHOUSE", "INVENTORY_MANAGER"),
  updateProductValidationRules,
  productController.update
);

router.delete(
  "/:id",
  authorizeRoles("ADMIN"),
  getProductByIdValidationRules,
  productController.delete
);

export default router;
