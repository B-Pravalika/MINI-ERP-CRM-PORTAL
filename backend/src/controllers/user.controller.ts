import { Request, Response, NextFunction } from "express";
import { userService } from "../services/user.service";
import { sendSuccess } from "../utils/apiResponse";

export class UserController {
  public getProfile = async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const userId = req.user?.userId;
      const user = await userService.getUserById(userId!);
      return sendSuccess(res, "User profile retrieved successfully", user, 200);
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController();
