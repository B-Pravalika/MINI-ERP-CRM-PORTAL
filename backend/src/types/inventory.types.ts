export type MovementType = "IN" | "OUT" | "STOCK_IN" | "STOCK_OUT" | "TRANSFER" | "ADJUSTMENT";

export interface StockMovement {
  id: string;
  reference_number: string;
  product_id: string;
  product_name?: string;
  product_sku?: string;
  movement_type: MovementType;
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  notes?: string | null;
  reason?: string | null;
  created_by?: string | null;
  creator_name?: string | null;
  created_at: Date;
}

export interface StockInDTO {
  product_id: string;
  quantity: number;
  notes?: string;
  reason?: string;
  reference_number?: string;
}

export interface StockOutDTO {
  product_id: string;
  quantity: number;
  notes?: string;
  reason?: string;
  reference_number?: string;
}

export interface StockHistoryQueryParams {
  page?: number;
  limit?: number;
  product_id?: string;
  movement_type?: string;
}
