import { Request, Response, NextFunction } from "express";
import { challanService } from "../services/challan.service";
import { sendSuccess } from "../utils/apiResponse";

export class ChallanController {
  public createDraft = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = req.user?.userId;
      const challan = await challanService.createDraftChallan(req.body, userId);
      return sendSuccess(res, "Sales Delivery Challan drafted successfully", challan, 201);
    } catch (error) {
      next(error);
    }
  };

  public confirm = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      const userId = req.user?.userId;
      const status = req.body.status || "CONFIRMED";
      const confirmedChallan = await challanService.confirmChallan(id, status, userId);
      return sendSuccess(res, `Sales Challan #${confirmedChallan.challan_number} confirmed & stock deducted successfully`, confirmedChallan, 200);
    } catch (error) {
      next(error);
    }
  };

  public cancel = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      const userId = req.user?.userId;
      const cancelledChallan = await challanService.cancelChallan(id, userId);
      return sendSuccess(res, `Sales Challan #${cancelledChallan.challan_number} cancelled & stock restored successfully`, cancelledChallan, 200);
    } catch (error) {
      next(error);
    }
  };

  public getById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      const challan = await challanService.getChallanDetails(id);
      return sendSuccess(res, "Sales Challan details retrieved successfully", challan, 200);
    } catch (error) {
      next(error);
    }
  };

  public list = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const customer_id = req.query.customer_id ? (req.query.customer_id as string) : undefined;
      const status = req.query.status ? (req.query.status as any) : undefined;

      const result = await challanService.listChallans({ page, limit, customer_id, status });
      return sendSuccess(res, "Sales Challan list retrieved successfully", result.challans, 200, {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const challanController = new ChallanController();
