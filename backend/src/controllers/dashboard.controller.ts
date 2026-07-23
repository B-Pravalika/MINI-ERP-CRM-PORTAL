import { Request, Response, NextFunction } from "express";
import { dashboardService } from "../services/dashboard.service";
import { sendSuccess } from "../utils/apiResponse";

export class DashboardController {
  public getOverview = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const overview = await dashboardService.getOverview();
      return sendSuccess(res, "Dashboard executive analytics retrieved successfully", overview, 200);
    } catch (error) {
      next(error);
    }
  };
}

export const dashboardController = new DashboardController();
