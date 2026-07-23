export interface DashboardKPIs {
  totalRevenue: number;
  totalChallans: number;
  totalCustomers: number;
  totalProducts: number;
  inventoryValue: number;
  lowStockAlertCount: number;
}

export interface MonthlySalesData {
  month: string;
  sales: number;
  orders: number;
}

export interface TopProductData {
  id: string;
  name: string;
  sku: string;
  totalQuantitySold: number;
  totalRevenue: number;
}

export interface DashboardOverview {
  kpis: DashboardKPIs;
  monthlySales: MonthlySalesData[];
  topProducts: TopProductData[];
}
