import { Router, Request, Response } from "express";
import pool from "../config/db";
import { sendSuccess, sendError } from "../utils/apiResponse";

const router = Router();

// General API health check
router.get("/health", (_req: Request, res: Response) => {
  return sendSuccess(res, "Mini ERP + CRM API Service is healthy and operational", {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Database connectivity test endpoint (does not alter or create tables)
router.get("/health/db", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT NOW() as current_time, current_database() as database");
    return sendSuccess(res, "Database connection is operational", {
      currentTime: result.rows[0].current_time,
      database: result.rows[0].database,
    });
  } catch (error: any) {
    return sendError(
      res,
      `Database Connection Failed: ${error.message}`,
      500
    );
  }
});

export default router;
