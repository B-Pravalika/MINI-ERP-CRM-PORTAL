import { dashboardModel } from "../models/dashboard.model";

export class DashboardService {
  async getOverview() {
    return dashboardModel.getOverview();
  }

  async getKPIs() {
    const overview = await dashboardModel.getOverview();
    return overview.kpis;
  }
}

export const dashboardService = new DashboardService();
