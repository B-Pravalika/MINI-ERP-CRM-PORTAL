import { Request, Response, NextFunction } from "express";
import { customerService } from "../services/customer.service";
import { sendSuccess } from "../utils/apiResponse";

export class CustomerController {
  public create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const customer = await customerService.createCustomer(req.body);
      return sendSuccess(res, "Customer created successfully", customer, 201);
    } catch (error) {
      next(error);
    }
  };

  public update = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      const updatedCustomer = await customerService.updateCustomer(id, req.body);
      return sendSuccess(res, "Customer updated successfully", updatedCustomer, 200);
    } catch (error) {
      next(error);
    }
  };

  public delete = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      await customerService.deleteCustomer(id);
      return sendSuccess(res, "Customer record deleted successfully", null, 200);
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
      const customer = await customerService.getCustomerDetails(id);
      return sendSuccess(res, "Customer details retrieved successfully", customer, 200);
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
      const search = req.query.search ? (req.query.search as string) : undefined;
      const status = req.query.status ? (req.query.status as any) : undefined;

      const result = await customerService.listCustomers({ page, limit, search, status });
      return sendSuccess(res, "Customer list retrieved successfully", result.customers, 200, {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (error) {
      next(error);
    }
  };

  public addNote = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      const { note } = req.body;
      const userId = req.user?.userId;
      const createdNote = await customerService.addFollowUpNote(id, note, userId);
      return sendSuccess(res, "Follow-up note recorded successfully", createdNote, 201);
    } catch (error) {
      next(error);
    }
  };

  public getNotes = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const id = req.params.id as string;
      const notes = await customerService.getFollowUpNotes(id);
      return sendSuccess(res, "Customer follow-up notes retrieved successfully", notes, 200);
    } catch (error) {
      next(error);
    }
  };
}

export const customerController = new CustomerController();
