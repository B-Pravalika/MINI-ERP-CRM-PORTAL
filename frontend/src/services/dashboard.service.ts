import { api } from "./api";

export interface DashboardOverviewData {
  kpis: {
    totalRevenue: number;
    totalChallans: number;
    totalCustomers: number;
    totalProducts: number;
    inventoryValue: number;
    lowStockAlertCount: number;
  };
  monthlySales: { month: string; sales: number; orders: number }[];
  topProducts: { id: string; name: string; sku: string; totalQuantitySold: number; totalRevenue: number }[];
}

export const getDashboardOverview = async (): Promise<DashboardOverviewData> => {
  const res: any = await api.get("/dashboard/kpis");
  return res.data;
};
