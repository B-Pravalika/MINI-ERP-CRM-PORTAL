import pool from "../config/db";
import { DashboardOverview, DashboardKPIs, MonthlySalesData, TopProductData } from "../types/dashboard.types";

export class DashboardModel {
  async getOverview(): Promise<DashboardOverview> {
    const revenueQuery = `
      SELECT COALESCE(SUM(grand_total), 0)::float as total_revenue
      FROM challans
      WHERE UPPER(status) IN ('CONFIRMED', 'DELIVERED', 'ISSUED');
    `;
    const challanCountQuery = `SELECT COUNT(*)::int as total_challans FROM challans;`;
    const customerCountQuery = `SELECT COUNT(*)::int as total_customers FROM customers WHERE UPPER(status) IN ('ACTIVE', 'LEAD');`;
    const productCountQuery = `SELECT COUNT(*)::int as total_products FROM products WHERE is_active = true;`;
    const inventoryValQuery = `
      SELECT COALESCE(SUM(cost_price * current_stock), 0)::float as inventory_val
      FROM products
      WHERE is_active = true;
    `;
    const lowStockCountQuery = `
      SELECT COUNT(*)::int as low_stock_count
      FROM products
      WHERE current_stock <= min_stock_alert AND is_active = true;
    `;

    const [revRes, challanRes, custRes, prodRes, invRes, lowRes] = await Promise.all([
      pool.query(revenueQuery),
      pool.query(challanCountQuery),
      pool.query(customerCountQuery),
      pool.query(productCountQuery),
      pool.query(inventoryValQuery),
      pool.query(lowStockCountQuery),
    ]);

    const kpis: DashboardKPIs = {
      totalRevenue: revRes.rows[0].total_revenue,
      totalChallans: challanRes.rows[0].total_challans,
      totalCustomers: custRes.rows[0].total_customers,
      totalProducts: prodRes.rows[0].total_products,
      inventoryValue: invRes.rows[0].inventory_val,
      lowStockAlertCount: lowRes.rows[0].low_stock_count,
    };

    const monthlyQuery = `
      SELECT 
        TO_CHAR(challan_date, 'Mon YYYY') as month,
        COALESCE(SUM(grand_total), 0)::float as sales,
        COUNT(id)::int as orders
      FROM challans
      WHERE UPPER(status) != 'CANCELLED'
      GROUP BY TO_CHAR(challan_date, 'Mon YYYY'), DATE_TRUNC('month', challan_date)
      ORDER BY DATE_TRUNC('month', challan_date) ASC
      LIMIT 6;
    `;
    const monthlyRes = await pool.query<MonthlySalesData>(monthlyQuery);

    const topProductsQuery = `
      SELECT 
        p.id, p.product_name as name, p.sku,
        SUM(ci.quantity)::int as totalquantitysold,
        SUM(ci.total_price)::float as totalrevenue
      FROM challan_items ci
      JOIN products p ON ci.product_id = p.id
      JOIN challans c ON ci.challan_id = c.id
      WHERE UPPER(c.status) != 'CANCELLED'
      GROUP BY p.id, p.product_name, p.sku
      ORDER BY totalrevenue DESC
      LIMIT 5;
    `;
    const topProductsRes = await pool.query(topProductsQuery);

    const topProducts: TopProductData[] = topProductsRes.rows.map((row) => ({
      id: row.id,
      name: row.name,
      sku: row.sku,
      totalQuantitySold: row.totalquantitysold,
      totalRevenue: row.totalrevenue,
    }));

    return {
      kpis,
      monthlySales: monthlyRes.rows,
      topProducts,
    };
  }
}

export const dashboardModel = new DashboardModel();
export const dashboardRepository = dashboardModel;
