import { Request, Response, NextFunction } from "express";
import { inventoryService } from "../services/inventory.service";
import { sendSuccess } from "../utils/apiResponse";

export class InventoryController {
  public stockIn = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = req.user?.userId;
      const movement = await inventoryService.processStockIn(req.body, userId);
      return sendSuccess(res, "Stock IN movement processed successfully", movement, 201);
    } catch (error) {
      next(error);
    }
  };

  public stockOut = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = req.user?.userId;
      const movement = await inventoryService.processStockOut(req.body, userId);
      return sendSuccess(res, "Stock OUT movement processed successfully", movement, 201);
    } catch (error) {
      next(error);
    }
  };

  public getHistory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const product_id = req.query.product_id ? (req.query.product_id as string) : undefined;
      const movement_type = req.query.movement_type ? (req.query.movement_type as any) : undefined;

      const result = await inventoryService.getStockHistory({ page, limit, product_id, movement_type });
      return sendSuccess(res, "Stock history retrieved successfully", result.movements, 200, {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (error) {
      next(error);
    }
  };

  public getLowStockAlerts = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const lowStockProducts = await inventoryService.getLowStockAlerts();
      return sendSuccess(res, "Low stock products retrieved successfully", lowStockProducts, 200);
    } catch (error) {
      next(error);
    }
  };
}

export const inventoryController = new InventoryController();
