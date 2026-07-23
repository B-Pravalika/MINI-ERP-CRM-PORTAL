import { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";
import { sendSuccess, sendError } from "../utils/apiResponse";

export class AuthController {
  public register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const authResult = await authService.register(req.body);
      return sendSuccess(
        res,
        "User account registered successfully",
        authResult,
        201
      );
    } catch (error) {
      next(error);
    }
  };

  public login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const authResult = await authService.login(req.body);
      return sendSuccess(
        res,
        "Login successful",
        authResult,
        200
      );
    } catch (error) {
      next(error);
    }
  };

  public getMe = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      if (!req.user) {
        return sendError(res, "Unauthorized", 401);
      }
      const userProfile = await authService.getCurrentUser(req.user.userId);
      return sendSuccess(
        res,
        "User profile retrieved successfully",
        userProfile,
        200
      );
    } catch (error) {
      next(error);
    }
  };

  public refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return sendError(res, "Refresh token is required", 400);
      }
      const tokenResult = await authService.refreshAccessToken(refreshToken);
      return sendSuccess(
        res,
        "Access token refreshed successfully",
        tokenResult,
        200
      );
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
