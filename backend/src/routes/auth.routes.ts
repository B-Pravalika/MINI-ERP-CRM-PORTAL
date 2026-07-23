import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import {
  registerValidationRules,
  loginValidationRules,
} from "../validators/auth.validator";
import { authenticateJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/rbac.middleware";

const router = Router();

// Public Authentication Endpoints
router.post("/register", registerValidationRules, authController.register);
router.post("/login", loginValidationRules, authController.login);
router.post("/refresh", authController.refreshToken);

// Protected Authentication Endpoints
router.get("/me", authenticateJWT, authController.getMe);

// Role Authorization Test Endpoints (Demonstrating RBAC guards)
router.get(
  "/admin-only",
  authenticateJWT,
  authorizeRoles("ADMIN"),
  (req, res) => {
    res.json({ message: "Welcome Admin! Access granted to sensitive admin portal.", user: (req as any).user });
  }
);

router.get(
  "/sales-only",
  authenticateJWT,
  authorizeRoles("ADMIN", "SALES", "SALES_MANAGER"),
  (req, res) => {
    res.json({ message: "Sales Access Granted! CRM data unlocked.", user: (req as any).user });
  }
);

router.get(
  "/warehouse-only",
  authenticateJWT,
  authorizeRoles("ADMIN", "WAREHOUSE", "INVENTORY_MANAGER"),
  (req, res) => {
    res.json({ message: "Warehouse Access Granted! Stock operations unlocked.", user: (req as any).user });
  }
);

router.get(
  "/accounts-only",
  authenticateJWT,
  authorizeRoles("ADMIN", "ACCOUNTS"),
  (req, res) => {
    res.json({ message: "Accounts Access Granted! Billing & financial ledgers unlocked.", user: (req as any).user });
  }
);

export default router;
