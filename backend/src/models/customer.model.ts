import pool from "../config/db";
import {
  Customer,
  CustomerNote,
  CustomerQueryParams,
  CustomerDetailResponse,
} from "../types/customer.types";

export class CustomerModel {
  async findByCode(code: string): Promise<Customer | null> {
    const query = `SELECT * FROM customers WHERE code = $1;`;
    const result = await pool.query<Customer>(query, [code.trim().toUpperCase()]);
    return result.rows[0] || null;
  }

  async findById(id: string): Promise<CustomerDetailResponse | null> {
    const customerQuery = `SELECT * FROM customers WHERE id = $1;`;
    const customerRes = await pool.query<Customer>(customerQuery, [id]);
    if (customerRes.rows.length === 0) return null;

    const customer = customerRes.rows[0];

    // Fetch notes for this customer
    const notesQuery = `
      SELECT n.id, n.customer_id, n.note, n.created_by, n.created_at, u.full_name as creator_name
      FROM customer_notes n
      LEFT JOIN users u ON n.created_by = u.id
      WHERE n.customer_id = $1
      ORDER BY n.created_at DESC;
    `;
    const notesRes = await pool.query<CustomerNote>(notesQuery, [id]);

    // Fetch order summary stats from challans table
    const statsQuery = `
      SELECT 
        COUNT(id)::int as total_challans_count,
        COALESCE(SUM(grand_total), 0)::float as total_order_value
      FROM challans
      WHERE customer_id = $1 AND status NOT IN ('CANCELLED', 'Cancelled');
    `;
    const statsRes = await pool.query(statsQuery, [id]);
    const stats = statsRes.rows[0] || { total_challans_count: 0, total_order_value: 0 };

    return {
      ...customer,
      activity_notes: notesRes.rows,
      total_challans_count: stats.total_challans_count,
      total_order_value: stats.total_order_value,
    };
  }

  async findAll(params: CustomerQueryParams): Promise<{ customers: Customer[]; total: number; page: number; totalPages: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryValues: any[] = [];
    let paramIndex = 1;

    if (params.search) {
      whereClauses.push(`(business_name ILIKE $${paramIndex} OR customer_name ILIKE $${paramIndex} OR code ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR mobile_number ILIKE $${paramIndex})`);
      queryValues.push(`%${params.search.trim()}%`);
      paramIndex++;
    }

    if (params.status) {
      whereClauses.push(`status = $${paramIndex}`);
      queryValues.push(params.status);
      paramIndex++;
    }

    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    // Count Total
    const countQuery = `SELECT COUNT(*)::int as total FROM customers ${whereString};`;
    const countRes = await pool.query(countQuery, queryValues);
    const total = countRes.rows[0].total;

    // Data Query
    const dataQuery = `
      SELECT * FROM customers
      ${whereString}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    queryValues.push(limit, offset);

    const dataRes = await pool.query<Customer>(dataQuery, queryValues);
    const totalPages = Math.ceil(total / limit);

    return {
      customers: dataRes.rows,
      total,
      page,
      totalPages,
    };
  }

  async create(dto: any): Promise<Customer> {
    const query = `
      INSERT INTO customers (
        code, customer_name, business_name, mobile_number, email, gst_number, customer_type,
        address, shipping_address, credit_limit, status, followup_date, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *;
    `;
    const values = [
      dto.code ? dto.code.trim().toUpperCase() : `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      dto.customer_name || dto.contact_name || dto.company_name || "Customer",
      dto.business_name || dto.company_name || "Business Entity",
      dto.mobile_number || dto.phone || "+1-555-0000",
      dto.email ? dto.email.trim().toLowerCase() : null,
      dto.gst_number || dto.tax_id || null,
      dto.customer_type || "Wholesale",
      dto.address || dto.billing_address || "Default Address",
      dto.shipping_address || dto.billing_address || "Default Shipping Address",
      dto.credit_limit !== undefined ? dto.credit_limit : 0.00,
      dto.status || "Active",
      dto.followup_date || null,
      dto.notes || null,
    ];

    const result = await pool.query<Customer>(query, values);
    return result.rows[0];
  }

  async update(id: string, dto: any): Promise<Customer | null> {
    const setFields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (dto.customer_name !== undefined || dto.contact_name !== undefined) {
      setFields.push(`customer_name = $${paramIndex++}`);
      values.push((dto.customer_name || dto.contact_name).trim());
    }
    if (dto.business_name !== undefined || dto.company_name !== undefined) {
      setFields.push(`business_name = $${paramIndex++}`);
      values.push((dto.business_name || dto.company_name).trim());
    }
    if (dto.mobile_number !== undefined || dto.phone !== undefined) {
      setFields.push(`mobile_number = $${paramIndex++}`);
      values.push((dto.mobile_number || dto.phone).trim());
    }
    if (dto.email !== undefined) {
      setFields.push(`email = $${paramIndex++}`);
      values.push(dto.email ? dto.email.trim().toLowerCase() : null);
    }
    if (dto.gst_number !== undefined || dto.tax_id !== undefined) {
      setFields.push(`gst_number = $${paramIndex++}`);
      values.push((dto.gst_number || dto.tax_id).trim());
    }
    if (dto.customer_type !== undefined) {
      setFields.push(`customer_type = $${paramIndex++}`);
      values.push(dto.customer_type);
    }
    if (dto.address !== undefined || dto.billing_address !== undefined) {
      setFields.push(`address = $${paramIndex++}`);
      values.push((dto.address || dto.billing_address).trim());
    }
    if (dto.credit_limit !== undefined) {
      setFields.push(`credit_limit = $${paramIndex++}`);
      values.push(dto.credit_limit);
    }
    if (dto.status !== undefined) {
      setFields.push(`status = $${paramIndex++}`);
      values.push(dto.status);
    }
    if (dto.followup_date !== undefined) {
      setFields.push(`followup_date = $${paramIndex++}`);
      values.push(dto.followup_date);
    }

    if (setFields.length === 0) {
      const existing = await this.findById(id);
      return existing;
    }

    values.push(id);
    const query = `
      UPDATE customers
      SET ${setFields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *;
    `;

    const result = await pool.query<Customer>(query, values);
    return result.rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const query = `DELETE FROM customers WHERE id = $1 RETURNING id;`;
    const result = await pool.query(query, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async addNote(customerId: string, note: string, userId?: string): Promise<CustomerNote> {
    const query = `
      INSERT INTO customer_notes (customer_id, note, created_by)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await pool.query<CustomerNote>(query, [customerId, note.trim(), userId || null]);
    
    // Fetch creator full name
    const populated = await pool.query<CustomerNote>(`
      SELECT n.id, n.customer_id, n.note, n.created_by, n.created_at, u.full_name as creator_name
      FROM customer_notes n
      LEFT JOIN users u ON n.created_by = u.id
      WHERE n.id = $1;
    `, [result.rows[0].id]);

    return populated.rows[0];
  }

  async getNotes(customerId: string): Promise<CustomerNote[]> {
    const query = `
      SELECT n.id, n.customer_id, n.note, n.created_by, n.created_at, u.full_name as creator_name
      FROM customer_notes n
      LEFT JOIN users u ON n.created_by = u.id
      WHERE n.customer_id = $1
      ORDER BY n.created_at DESC;
    `;
    const result = await pool.query<CustomerNote>(query, [customerId]);
    return result.rows;
  }
}

export const customerModel = new CustomerModel();
export const customerRepository = customerModel;
