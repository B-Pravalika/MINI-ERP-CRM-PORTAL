import { userModel } from "../models/user.model";

export class UserService {
  async getUserById(id: string) {
    return userModel.findById(id);
  }
}

export const userService = new UserService();
