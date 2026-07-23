import pool from "../config/db";
import {
  Challan,
  ChallanItem,
  CreateChallanDTO,
  ChallanQueryParams,
  ChallanStatus,
} from "../types/challan.types";
import { Product } from "../types/product.types";

export class ChallanModel {
  private generateChallanNumber(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `CHAL-${year}-${random}`;
  }

  async findById(id: string): Promise<Challan | null> {
    const challanQuery = `
      SELECT c.*, cust.business_name as customer_name, cust.code as customer_code
      FROM challans c
      JOIN customers cust ON c.customer_id = cust.id
      WHERE c.id = $1;
    `;
    const challanRes = await pool.query<Challan>(challanQuery, [id]);
    if (challanRes.rows.length === 0) return null;

    const challan = challanRes.rows[0];

    const itemsQuery = `
      SELECT id, challan_id, product_id, product_name_snapshot, product_sku_snapshot,
             quantity, unit_price, tax_rate, tax_amount, total_price
      FROM challan_items
      WHERE challan_id = $1;
    `;
    const itemsRes = await pool.query<ChallanItem>(itemsQuery, [id]);
    challan.items = itemsRes.rows;

    return challan;
  }

  async findAll(params: ChallanQueryParams): Promise<{ challans: Challan[]; total: number; page: number; totalPages: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryValues: any[] = [];
    let paramIndex = 1;

    if (params.customer_id) {
      whereClauses.push(`c.customer_id = $${paramIndex}`);
      queryValues.push(params.customer_id);
      paramIndex++;
    }

    if (params.status) {
      whereClauses.push(`c.status ILIKE $${paramIndex}`);
      queryValues.push(params.status);
      paramIndex++;
    }

    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const countQuery = `SELECT COUNT(*)::int as total FROM challans c ${whereString};`;
    const countRes = await pool.query(countQuery, queryValues);
    const total = countRes.rows[0].total;

    const dataQuery = `
      SELECT c.*, cust.business_name as customer_name, cust.code as customer_code
      FROM challans c
      JOIN customers cust ON c.customer_id = cust.id
      ${whereString}
      ORDER BY c.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    queryValues.push(limit, offset);

    const dataRes = await pool.query<Challan>(dataQuery, queryValues);
    const totalPages = Math.ceil(total / limit);

    return {
      challans: dataRes.rows,
      total,
      page,
      totalPages,
    };
  }

  async createDraft(dto: CreateChallanDTO, userId?: string): Promise<Challan> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      let subtotal = 0;
      let totalTax = 0;
      let totalQty = 0;
      const itemSnapshots = [];

      for (const item of dto.items) {
        const prodRes = await client.query<Product>(
          `SELECT id, product_name as name, sku, unit_price as selling_price FROM products WHERE id = $1 AND is_active = true;`,
          [item.product_id]
        );
        if (prodRes.rows.length === 0) {
          const error: any = new Error(`Product with ID '${item.product_id}' not found or is inactive.`);
          error.statusCode = 404;
          throw error;
        }

        const product = prodRes.rows[0];
        const unitPrice = item.unit_price ?? product.selling_price ?? product.unit_price ?? 0.00;
        const itemSubtotal = item.quantity * unitPrice;
        const taxRate = item.tax_rate ?? 0.00;
        const itemTax = (itemSubtotal * taxRate) / 100;
        const itemTotal = itemSubtotal + itemTax;

        subtotal += itemSubtotal;
        totalTax += itemTax;
        totalQty += item.quantity;

        itemSnapshots.push({
          product_id: product.id,
          product_name_snapshot: product.name || product.product_name,
          product_sku_snapshot: product.sku,
          quantity: item.quantity,
          unit_price: unitPrice,
          tax_rate: taxRate,
          tax_amount: itemTax,
          total_price: itemTotal,
        });
      }

      const discount = dto.discount_amount || 0.00;
      const grandTotal = Math.max(0, subtotal + totalTax - discount);
      const challanNumber = this.generateChallanNumber();

      const insertHeaderQuery = `
        INSERT INTO challans (
          challan_number, customer_id, total_quantity, subtotal, tax_amount, discount_amount, grand_total, status, notes, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'Draft', $8, $9)
        RETURNING *;
      `;
      const headerRes = await client.query<Challan>(insertHeaderQuery, [
        challanNumber,
        dto.customer_id,
        totalQty,
        subtotal,
        totalTax,
        discount,
        grandTotal,
        dto.notes || null,
        userId || null,
      ]);

      const createdChallan = headerRes.rows[0];

      for (const item of itemSnapshots) {
        const insertItemQuery = `
          INSERT INTO challan_items (
            challan_id, product_id, product_name_snapshot, product_sku_snapshot,
            quantity, unit_price, tax_rate, tax_amount, total_price
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);
        `;
        await client.query(insertItemQuery, [
          createdChallan.id,
          item.product_id,
          item.product_name_snapshot,
          item.product_sku_snapshot,
          item.quantity,
          item.unit_price,
          item.tax_rate,
          item.tax_amount,
          item.total_price,
        ]);
      }

      await client.query("COMMIT");

      return (await this.findById(createdChallan.id))!;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async confirmChallan(id: string, targetStatus: ChallanStatus = "Confirmed", userId?: string): Promise<Challan> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const challanRes = await client.query<Challan>(
        `SELECT * FROM challans WHERE id = $1 FOR UPDATE;`,
        [id]
      );
      if (challanRes.rows.length === 0) {
        const error: any = new Error("Sales Challan entity not found");
        error.statusCode = 404;
        throw error;
      }

      const challan = challanRes.rows[0];

      if (challan.status.toUpperCase() === targetStatus.toUpperCase()) {
        await client.query("COMMIT");
        return (await this.findById(id))!;
      }

      if (challan.status.toUpperCase() === "CANCELLED") {
        const error: any = new Error("Cannot confirm a cancelled sales challan.");
        error.statusCode = 400;
        throw error;
      }

      if (challan.status.toUpperCase() === "DRAFT") {
        const itemsRes = await client.query<ChallanItem>(
          `SELECT * FROM challan_items WHERE challan_id = $1;`,
          [id]
        );

        for (const item of itemsRes.rows) {
          const prodRes = await client.query<Product>(
            `SELECT id, product_name as name, sku, current_stock as stock_quantity FROM products WHERE id = $1 FOR UPDATE;`,
            [item.product_id]
          );

          if (prodRes.rows.length === 0) {
            const error: any = new Error(`Product '${item.product_name_snapshot}' not found in active catalog.`);
            error.statusCode = 404;
            throw error;
          }

          const product = prodRes.rows[0];
          const previousQty = product.stock_quantity ?? product.current_stock ?? 0;

          if (previousQty < item.quantity) {
            const error: any = new Error(
              `Cannot confirm Challan #${challan.challan_number}: Insufficient stock for product '${product.name || product.product_name}' (SKU: ${product.sku}). Required: ${item.quantity}, Available: ${previousQty}`
            );
            error.statusCode = 400;
            throw error;
          }

          const newQty = previousQty - item.quantity;

          await client.query(`UPDATE products SET current_stock = $1 WHERE id = $2;`, [newQty, product.id]);

          const refNumber = `DISPATCH-${challan.challan_number}-${item.product_sku_snapshot}`;
          await client.query(
            `
            INSERT INTO stock_movements (
              reference_number, product_id, movement_type, quantity, previous_quantity, new_quantity, reason, created_by
            )
            VALUES ($1, $2, 'OUT', $3, $4, $5, $6, $7)
            ON CONFLICT (reference_number) DO NOTHING;
            `,
            [
              refNumber,
              product.id,
              -item.quantity,
              previousQty,
              newQty,
              `Stock deducted upon confirmation of Sales Challan #${challan.challan_number}`,
              userId || null,
            ]
          );
        }
      }

      await client.query(`UPDATE challans SET status = $1 WHERE id = $2;`, [targetStatus, id]);

      await client.query("COMMIT");

      return (await this.findById(id))!;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async cancelChallan(id: string, userId?: string): Promise<Challan> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const challanRes = await client.query<Challan>(
        `SELECT * FROM challans WHERE id = $1 FOR UPDATE;`,
        [id]
      );
      if (challanRes.rows.length === 0) {
        const error: any = new Error("Sales Challan entity not found");
        error.statusCode = 404;
        throw error;
      }

      const challan = challanRes.rows[0];

      if (challan.status.toUpperCase() === "CANCELLED") {
        await client.query("COMMIT");
        return (await this.findById(id))!;
      }

      if (["CONFIRMED", "ISSUED", "DELIVERED"].includes(challan.status.toUpperCase())) {
        const itemsRes = await client.query<ChallanItem>(
          `SELECT * FROM challan_items WHERE challan_id = $1;`,
          [id]
        );

        for (const item of itemsRes.rows) {
          const prodRes = await client.query<Product>(
            `SELECT id, product_name as name, sku, current_stock as stock_quantity FROM products WHERE id = $1 FOR UPDATE;`,
            [item.product_id]
          );

          if (prodRes.rows.length > 0) {
            const product = prodRes.rows[0];
            const previousQty = product.stock_quantity ?? product.current_stock ?? 0;
            const newQty = previousQty + item.quantity;

            await client.query(`UPDATE products SET current_stock = $1 WHERE id = $2;`, [newQty, product.id]);

            const refNumber = `RESTORE-${challan.challan_number}-${item.product_sku_snapshot}`;
            await client.query(
              `
              INSERT INTO stock_movements (
                reference_number, product_id, movement_type, quantity, previous_quantity, new_quantity, reason, created_by
              )
              VALUES ($1, $2, 'IN', $3, $4, $5, $6, $7)
              ON CONFLICT (reference_number) DO NOTHING;
              `,
              [
                refNumber,
                product.id,
                item.quantity,
                previousQty,
                newQty,
                `Stock restored due to cancellation of Sales Challan #${challan.challan_number}`,
                userId || null,
              ]
            );
          }
        }
      }

      await client.query(`UPDATE challans SET status = 'Cancelled' WHERE id = $1;`, [id]);

      await client.query("COMMIT");

      return (await this.findById(id))!;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

export const challanModel = new ChallanModel();
export const challanRepository = challanModel;
