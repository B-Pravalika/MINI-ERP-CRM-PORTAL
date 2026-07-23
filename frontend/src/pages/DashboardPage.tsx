import React, { useEffect, useState } from "react";
import { getDashboardOverview, DashboardOverviewData } from "../services/dashboard.service";
import { formatCurrency } from "../utils/formatters";
import { DollarSign, FileText, Users, Package, AlertTriangle, TrendingUp } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await getDashboardOverview();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) {
    return <div style={{ padding: "2rem", color: "var(--text-secondary)" }}>Loading executive dashboard analytics...</div>;
  }

  const kpis = data?.kpis;

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>ERP+CRM Dashboard</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Real-time business performance metrics & inventory overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(16, 185, 129, 0.15)", color: "var(--success)" }}>
            <DollarSign size={26} />
          </div>
          <div>
            <div className="stat-label">Total Delivered Sales</div>
            <div className="stat-val">{formatCurrency(kpis?.totalRevenue || 0)}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(99, 102, 241, 0.15)", color: "var(--primary-accent)" }}>
            <FileText size={26} />
          </div>
          <div>
            <div className="stat-label">Total Sales Challans</div>
            <div className="stat-val">{kpis?.totalChallans || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(59, 130, 246, 0.15)", color: "var(--info)" }}>
            <Users size={26} />
          </div>
          <div>
            <div className="stat-label">Active CRM Customers</div>
            <div className="stat-val">{kpis?.totalCustomers || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "rgba(245, 158, 11, 0.15)", color: "var(--warning)" }}>
            <AlertTriangle size={26} />
          </div>
          <div>
            <div className="stat-label">Low Stock Warnings</div>
            <div className="stat-val" style={{ color: (kpis?.lowStockAlertCount || 0) > 0 ? "var(--warning)" : "inherit" }}>
              {kpis?.lowStockAlertCount || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Tables Section */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "1.5rem" }}>
        {/* Top Selling Products */}
        <div className="table-container">
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <TrendingUp size={20} color="var(--primary-accent)" />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Top Selling Products</h3>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product SKU</th>
                <th>Product Name</th>
                <th>Qty Sold</th>
                <th>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data?.topProducts && data.topProducts.length > 0 ? (
                data.topProducts.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.sku}</td>
                    <td>{p.name}</td>
                    <td>{p.totalQuantitySold}</td>
                    <td style={{ color: "var(--success)", fontWeight: 600 }}>{formatCurrency(p.totalRevenue)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>
                    No sales item history recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Monthly Sales Breakdown */}
        <div className="table-container">
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Package size={20} color="var(--success)" />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Inventory Valuation Summary</h3>
          </div>
          <div style={{ padding: "2rem", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
              {formatCurrency(kpis?.inventoryValue || 0)}
            </div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Total On-Hand Inventory Valuation (Cost Price Basis) across {kpis?.totalProducts || 0} Products.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
