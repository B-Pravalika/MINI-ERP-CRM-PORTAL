export type ChallanStatus = "Draft" | "Confirmed" | "Cancelled" | "DRAFT" | "CONFIRMED" | "ISSUED" | "DELIVERED" | "CANCELLED";

export interface ChallanItem {
  id: string;
  challan_id: string;
  product_id: string;
  product_name_snapshot: string;
  product_sku_snapshot: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  tax_amount: number;
  total_price: number;
}

export interface Challan {
  id: string;
  challan_number: string;
  customer_id: string;
  customer_name?: string;
  customer_code?: string;
  challan_date: Date | string;
  total_quantity: number;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  grand_total: number;
  status: ChallanStatus;
  notes?: string | null;
  created_by?: string | null;
  created_at: Date;
  updated_at: Date;
  items?: ChallanItem[];
}

export interface CreateChallanItemDTO {
  product_id: string;
  quantity: number;
  unit_price?: number;
  tax_rate?: number;
}

export interface CreateChallanDTO {
  customer_id: string;
  items: CreateChallanItemDTO[];
  discount_amount?: number;
  notes?: string;
}

export interface ChallanQueryParams {
  page?: number;
  limit?: number;
  customer_id?: string;
  status?: string;
}
