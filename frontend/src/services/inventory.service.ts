import { api } from "./api";

export interface StockMovement {
  id: string;
  reference_number: string;
  product_name: string;
  product_sku: string;
  movement_type: "STOCK_IN" | "STOCK_OUT" | "TRANSFER" | "ADJUSTMENT";
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  notes?: string;
  created_at: string;
}

export const processStockIn = async (productId: string, quantity: number, notes?: string) => {
  const res: any = await api.post("/inventory/stock-in", { product_id: productId, quantity, notes });
  return res.data;
};

export const processStockOut = async (productId: string, quantity: number, notes?: string) => {
  const res: any = await api.post("/inventory/stock-out", { product_id: productId, quantity, notes });
  return res.data;
};

export const getStockHistory = async (productId?: string) => {
  const res: any = await api.get("/inventory/history", { params: { product_id: productId } });
  return res.data;
};

export const getLowStockAlerts = async () => {
  const res: any = await api.get("/inventory/low-stock");
  return res.data;
};
