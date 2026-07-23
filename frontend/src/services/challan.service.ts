import { api } from "./api";

export interface ChallanItem {
  id?: string;
  product_id: string;
  product_name_snapshot?: string;
  product_sku_snapshot?: string;
  quantity: number;
  unit_price: number;
  tax_rate?: number;
  tax_amount?: number;
  total_price?: number;
}

export interface Challan {
  id: string;
  challan_number: string;
  customer_name: string;
  challan_date: string;
  grand_total: number;
  status: "DRAFT" | "CONFIRMED" | "ISSUED" | "DELIVERED" | "CANCELLED";
  created_at: string;
  items?: ChallanItem[];
}

export const getChallans = async (status?: string) => {
  const res: any = await api.get("/challans", { params: { status } });
  return res.data;
};

export const getChallanById = async (id: string) => {
  const res: any = await api.get(`/challans/${id}`);
  return res.data;
};

export const createChallan = async (customerId: string, items: ChallanItem[], discountAmount?: number, notes?: string) => {
  const res: any = await api.post("/challans", { customer_id: customerId, items, discount_amount: discountAmount, notes });
  return res.data;
};

export const updateChallanStatus = async (id: string, status: string) => {
  const res: any = await api.patch(`/challans/${id}/status`, { status });
  return res.data;
};
