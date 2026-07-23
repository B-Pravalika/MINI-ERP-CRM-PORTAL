export interface ChallanItemModel {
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
