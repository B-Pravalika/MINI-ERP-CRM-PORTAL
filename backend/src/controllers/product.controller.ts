import { Request, Response, NextFunction } from "express";
import { productService } from "../services/product.service";
import { sendSuccess } from "../utils/apiResponse";

export class ProductController {
  public create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const product = await productService.createProduct(req.body);
      return sendSuccess(res, "Product added to catalog successfully", product, 201);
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
      const updatedProduct = await productService.updateProduct(id, req.body);
      return sendSuccess(res, "Product updated successfully", updatedProduct, 200);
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
      await productService.deleteProduct(id);
      return sendSuccess(res, "Product deleted successfully", null, 200);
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
      const product = await productService.getProductDetails(id);
      return sendSuccess(res, "Product details retrieved successfully", product, 200);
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
      const category = req.query.category ? (req.query.category as string) : undefined;
      const is_low_stock = req.query.is_low_stock === "true";

      const result = await productService.listProducts({ page, limit, search, category, is_low_stock });
      return sendSuccess(res, "Product catalog retrieved successfully", result.products, 200, {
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

export const productController = new ProductController();
