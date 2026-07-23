import pool from "../config/db";
import {
  StockMovement,
  StockInDTO,
  StockOutDTO,
  StockHistoryQueryParams,
} from "../types/inventory.types";
import { Product } from "../types/product.types";

export class StockModel {
  private generateReference(prefix: string): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${timestamp}-${random}`;
  }

  async processStockIn(dto: StockInDTO, userId?: string): Promise<StockMovement> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const lockQuery = `SELECT id, product_name as name, sku, current_stock as stock_quantity FROM products WHERE id = $1 AND is_active = true FOR UPDATE;`;
      const productRes = await client.query<Product>(lockQuery, [dto.product_id]);
      if (productRes.rows.length === 0) {
        const error: any = new Error("Product entity not found or is inactive");
        error.statusCode = 404;
        throw error;
      }

      const product = productRes.rows[0];
      const previousQty = product.stock_quantity ?? product.current_stock ?? 0;
      const newQty = previousQty + dto.quantity;

      const updateQuery = `UPDATE products SET current_stock = $1 WHERE id = $2;`;
      await client.query(updateQuery, [newQty, product.id]);

      const refNumber = dto.reference_number || this.generateReference("MOV-IN");
      const insertMovementQuery = `
        INSERT INTO stock_movements (
          reference_number, product_id, movement_type, quantity, previous_quantity, new_quantity, reason, created_by
        )
        VALUES ($1, $2, 'IN', $3, $4, $5, $6, $7)
        RETURNING *, reason as notes;
      `;
      const movementRes = await client.query<StockMovement>(insertMovementQuery, [
        refNumber,
        product.id,
        dto.quantity,
        previousQty,
        newQty,
        dto.notes || dto.reason || "Stock received into warehouse inventory",
        userId || null,
      ]);

      await client.query("COMMIT");

      return {
        ...movementRes.rows[0],
        product_name: product.name || product.product_name,
        product_sku: product.sku,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async processStockOut(dto: StockOutDTO, userId?: string): Promise<StockMovement> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const lockQuery = `SELECT id, product_name as name, sku, current_stock as stock_quantity FROM products WHERE id = $1 AND is_active = true FOR UPDATE;`;
      const productRes = await client.query<Product>(lockQuery, [dto.product_id]);
      if (productRes.rows.length === 0) {
        const error: any = new Error("Product entity not found or is inactive");
        error.statusCode = 404;
        throw error;
      }

      const product = productRes.rows[0];
      const previousQty = product.stock_quantity ?? product.current_stock ?? 0;

      if (previousQty < dto.quantity) {
        const error: any = new Error(
          `Insufficient stock available for '${product.name || product.product_name}' (SKU: ${product.sku}). Requested: ${dto.quantity}, Available: ${previousQty}`
        );
        error.statusCode = 400;
        throw error;
      }

      const newQty = previousQty - dto.quantity;

      const updateQuery = `UPDATE products SET current_stock = $1 WHERE id = $2;`;
      await client.query(updateQuery, [newQty, product.id]);

      const refNumber = dto.reference_number || this.generateReference("MOV-OUT");
      const insertMovementQuery = `
        INSERT INTO stock_movements (
          reference_number, product_id, movement_type, quantity, previous_quantity, new_quantity, reason, created_by
        )
        VALUES ($1, $2, 'OUT', $3, $4, $5, $6, $7)
        RETURNING *, reason as notes;
      `;
      const movementRes = await client.query<StockMovement>(insertMovementQuery, [
        refNumber,
        product.id,
        -dto.quantity,
        previousQty,
        newQty,
        dto.notes || dto.reason || "Stock dispatched for customer order",
        userId || null,
      ]);

      await client.query("COMMIT");

      return {
        ...movementRes.rows[0],
        product_name: product.name || product.product_name,
        product_sku: product.sku,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async getHistory(params: StockHistoryQueryParams): Promise<{ movements: StockMovement[]; total: number; page: number; totalPages: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryValues: any[] = [];
    let paramIndex = 1;

    if (params.product_id) {
      whereClauses.push(`m.product_id = $${paramIndex}`);
      queryValues.push(params.product_id);
      paramIndex++;
    }

    if (params.movement_type) {
      whereClauses.push(`(m.movement_type = $${paramIndex} OR m.movement_type = 'STOCK_' || $${paramIndex})`);
      queryValues.push(params.movement_type);
      paramIndex++;
    }

    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const countQuery = `SELECT COUNT(*)::int as total FROM stock_movements m ${whereString};`;
    const countRes = await pool.query(countQuery, queryValues);
    const total = countRes.rows[0].total;

    const dataQuery = `
      SELECT 
        m.id, m.reference_number, m.product_id, m.movement_type, m.quantity,
        m.previous_quantity, m.new_quantity, m.reason as notes, m.reason, m.created_by, m.created_at,
        p.product_name as product_name, p.sku as product_sku,
        u.full_name as creator_name
      FROM stock_movements m
      JOIN products p ON m.product_id = p.id
      LEFT JOIN users u ON m.created_by = u.id
      ${whereString}
      ORDER BY m.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    queryValues.push(limit, offset);

    const dataRes = await pool.query<StockMovement>(dataQuery, queryValues);
    const totalPages = Math.ceil(total / limit);

    return {
      movements: dataRes.rows,
      total,
      page,
      totalPages,
    };
  }

  async getLowStockAlerts(): Promise<Product[]> {
    const query = `
      SELECT *, product_name as name, unit_price as selling_price, current_stock as stock_quantity FROM products
      WHERE current_stock <= min_stock_alert AND is_active = true
      ORDER BY current_stock ASC;
    `;
    const result = await pool.query<Product>(query);
    return result.rows;
  }
}

export const stockModel = new StockModel();
export const inventoryRepository = stockModel;
