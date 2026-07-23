import pool from "../config/db";
import { Product, ProductQueryParams } from "../types/product.types";

export class ProductModel {
  async findBySku(sku: string): Promise<Product | null> {
    const query = `
      SELECT *, product_name as name, unit_price as selling_price, current_stock as stock_quantity
      FROM products WHERE sku = $1;
    `;
    const result = await pool.query<Product>(query, [sku.trim().toUpperCase()]);
    return result.rows[0] || null;
  }

  async findById(id: string): Promise<Product | null> {
    const query = `
      SELECT *, product_name as name, unit_price as selling_price, current_stock as stock_quantity
      FROM products WHERE id = $1;
    `;
    const result = await pool.query<Product>(query, [id]);
    return result.rows[0] || null;
  }

  async findAll(params: ProductQueryParams): Promise<{ products: Product[]; total: number; page: number; totalPages: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const whereClauses: string[] = ["is_active = true"];
    const queryValues: any[] = [];
    let paramIndex = 1;

    if (params.search) {
      whereClauses.push(`(product_name ILIKE $${paramIndex} OR sku ILIKE $${paramIndex} OR barcode ILIKE $${paramIndex} OR category ILIKE $${paramIndex})`);
      queryValues.push(`%${params.search.trim()}%`);
      paramIndex++;
    }

    if (params.category) {
      whereClauses.push(`category ILIKE $${paramIndex}`);
      queryValues.push(params.category.trim());
      paramIndex++;
    }

    if (params.is_low_stock) {
      whereClauses.push(`current_stock <= min_stock_alert`);
    }

    const whereString = `WHERE ${whereClauses.join(" AND ")}`;

    // Count Total
    const countQuery = `SELECT COUNT(*)::int as total FROM products ${whereString};`;
    const countRes = await pool.query(countQuery, queryValues);
    const total = countRes.rows[0].total;

    // Data Query
    const dataQuery = `
      SELECT *, product_name as name, unit_price as selling_price, current_stock as stock_quantity
      FROM products
      ${whereString}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    queryValues.push(limit, offset);

    const dataRes = await pool.query<Product>(dataQuery, queryValues);
    const totalPages = Math.ceil(total / limit);

    return {
      products: dataRes.rows,
      total,
      page,
      totalPages,
    };
  }

  async create(dto: any): Promise<Product> {
    const query = `
      INSERT INTO products (
        sku, barcode, product_name, description, category, uom,
        cost_price, unit_price, current_stock, min_stock_alert, location_warehouse, is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *, product_name as name, unit_price as selling_price, current_stock as stock_quantity;
    `;
    const values = [
      dto.sku.trim().toUpperCase(),
      dto.barcode ? dto.barcode.trim() : null,
      (dto.product_name || dto.name).trim(),
      dto.description ? dto.description.trim() : null,
      dto.category ? dto.category.trim() : "General",
      dto.uom ? dto.uom.trim().toUpperCase() : "PCS",
      dto.cost_price !== undefined ? dto.cost_price : 0.00,
      dto.unit_price !== undefined ? dto.unit_price : (dto.selling_price || 0.00),
      dto.current_stock !== undefined ? dto.current_stock : (dto.stock_quantity || 0),
      dto.min_stock_alert !== undefined ? dto.min_stock_alert : 10,
      dto.location_warehouse || "Main Warehouse Dock A",
      dto.is_active !== undefined ? dto.is_active : true,
    ];

    const result = await pool.query<Product>(query, values);
    return result.rows[0];
  }

  async update(id: string, dto: any): Promise<Product | null> {
    const setFields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (dto.barcode !== undefined) {
      setFields.push(`barcode = $${paramIndex++}`);
      values.push(dto.barcode ? dto.barcode.trim() : null);
    }
    if (dto.product_name !== undefined || dto.name !== undefined) {
      setFields.push(`product_name = $${paramIndex++}`);
      values.push((dto.product_name || dto.name).trim());
    }
    if (dto.description !== undefined) {
      setFields.push(`description = $${paramIndex++}`);
      values.push(dto.description ? dto.description.trim() : null);
    }
    if (dto.category !== undefined) {
      setFields.push(`category = $${paramIndex++}`);
      values.push(dto.category.trim());
    }
    if (dto.uom !== undefined) {
      setFields.push(`uom = $${paramIndex++}`);
      values.push(dto.uom.trim().toUpperCase());
    }
    if (dto.cost_price !== undefined) {
      setFields.push(`cost_price = $${paramIndex++}`);
      values.push(dto.cost_price);
    }
    if (dto.unit_price !== undefined || dto.selling_price !== undefined) {
      setFields.push(`unit_price = $${paramIndex++}`);
      values.push(dto.unit_price !== undefined ? dto.unit_price : dto.selling_price);
    }
    if (dto.min_stock_alert !== undefined) {
      setFields.push(`min_stock_alert = $${paramIndex++}`);
      values.push(dto.min_stock_alert);
    }
    if (dto.location_warehouse !== undefined) {
      setFields.push(`location_warehouse = $${paramIndex++}`);
      values.push(dto.location_warehouse);
    }
    if (dto.is_active !== undefined) {
      setFields.push(`is_active = $${paramIndex++}`);
      values.push(dto.is_active);
    }

    if (setFields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const query = `
      UPDATE products
      SET ${setFields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *, product_name as name, unit_price as selling_price, current_stock as stock_quantity;
    `;

    const result = await pool.query<Product>(query, values);
    return result.rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const query = `UPDATE products SET is_active = false WHERE id = $1 RETURNING id;`;
    const result = await pool.query(query, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export const productModel = new ProductModel();
export const productRepository = productModel;
