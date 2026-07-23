import { userModel } from "../models/user.model";
import { comparePassword, hashPassword } from "../utils/bcrypt";
import { generateAccessToken, generateRefreshToken, verifyToken } from "../utils/jwt";
import { RegisterDTO, LoginDTO, AuthResponse } from "../types/auth.types";

export class AuthService {
  async register(dto: RegisterDTO): Promise<AuthResponse> {
    const existingUser = await userModel.findByEmail(dto.email);
    if (existingUser) {
      const error: any = new Error(`User with email '${dto.email}' already exists`);
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await hashPassword(dto.password);
    const user = await userModel.create({
      email: dto.email,
      password_hash: passwordHash,
      full_name: dto.full_name,
      role: dto.role || "Sales",
      phone: dto.phone,
    });

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        is_active: user.is_active,
        created_at: user.created_at,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(dto: LoginDTO): Promise<AuthResponse> {
    const user = await userModel.findByEmail(dto.email);
    if (!user) {
      const error: any = new Error("Invalid email or password credentials");
      error.statusCode = 401;
      throw error;
    }

    if (!user.is_active) {
      const error: any = new Error("User account is deactivated. Contact Administrator.");
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await comparePassword(dto.password, user.password_hash);
    if (!isMatch) {
      const error: any = new Error("Invalid email or password credentials");
      error.statusCode = 401;
      throw error;
    }

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        is_active: user.is_active,
        created_at: user.created_at,
      },
      accessToken,
      refreshToken,
    };
  }

  async getCurrentUser(userId: string) {
    const user = await userModel.findById(userId);
    if (!user) {
      const error: any = new Error("User entity not found");
      error.statusCode = 404;
      throw error;
    }
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      is_active: user.is_active,
      created_at: user.created_at,
    };
  }

  async refreshAccessToken(token: string) {
    const decoded = verifyToken(token);
    const user = await userModel.findById(decoded.userId);
    if (!user || !user.is_active) {
      const error: any = new Error("Invalid or inactive user token");
      error.statusCode = 401;
      throw error;
    }
    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const newAccessToken = generateAccessToken(tokenPayload);
    return { accessToken: newAccessToken };
  }

  verifyToken(token: string) {
    return verifyToken(token);
  }
}

export const authService = new AuthService();
