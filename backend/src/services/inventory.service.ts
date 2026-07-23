import { stockModel } from "../models/stock.model";
import { StockInDTO, StockOutDTO, StockHistoryQueryParams } from "../types/inventory.types";

export class InventoryService {
  async processStockIn(dto: StockInDTO, userId?: string) {
    return stockModel.processStockIn(dto, userId);
  }

  async processStockOut(dto: StockOutDTO, userId?: string) {
    return stockModel.processStockOut(dto, userId);
  }

  async getHistory(params: StockHistoryQueryParams) {
    return stockModel.getHistory(params);
  }

  async getStockHistory(params: StockHistoryQueryParams) {
    return stockModel.getHistory(params);
  }

  async getLowStockAlerts() {
    return stockModel.getLowStockAlerts();
  }
}

export const inventoryService = new InventoryService();
