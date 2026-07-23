import pool from "../config/db";
import { User } from "../types/auth.types";

export interface CreateUserModelDTO {
  email: string;
  password_hash: string;
  full_name: string;
  role?: string;
  phone?: string | null;
  is_active?: boolean;
}

export class UserModel {
  async findByEmail(email: string): Promise<User | null> {
    const query = `SELECT * FROM users WHERE email = $1;`;
    const result = await pool.query<User>(query, [email.trim().toLowerCase()]);
    return result.rows[0] || null;
  }

  async findById(id: string): Promise<User | null> {
    const query = `
      SELECT id, email, password_hash, full_name, role, phone, is_active, created_at, updated_at
      FROM users WHERE id = $1;
    `;
    const result = await pool.query<User>(query, [id]);
    return result.rows[0] || null;
  }

  async create(dto: CreateUserModelDTO): Promise<User> {
    const query = `
      INSERT INTO users (email, password_hash, full_name, role, phone, is_active)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, email, password_hash, full_name, role, phone, is_active, created_at, updated_at;
    `;
    const values = [
      dto.email.trim().toLowerCase(),
      dto.password_hash,
      dto.full_name.trim(),
      dto.role || "Sales",
      dto.phone ? dto.phone.trim() : null,
      dto.is_active !== undefined ? dto.is_active : true,
    ];

    const result = await pool.query<User>(query, values);
    return result.rows[0];
  }
}

export const userModel = new UserModel();
export const userRepository = userModel;
