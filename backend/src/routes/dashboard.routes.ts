import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller";
import { authenticateJWT } from "../middleware/auth.middleware";

const router = Router();

// Protect dashboard routes with JWT authentication
router.use(authenticateJWT);

router.get("/kpis", dashboardController.getOverview);

export default router;
