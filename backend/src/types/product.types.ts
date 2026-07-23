export interface Product {
  id: string;
  sku: string;
  barcode?: string | null;
  product_name: string;
  name?: string;
  description?: string | null;
  category: string;
  uom: string;
  cost_price: number;
  unit_price: number;
  selling_price?: number;
  current_stock: number;
  stock_quantity?: number;
  min_stock_alert: number;
  location_warehouse: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateProductDTO {
  sku: string;
  barcode?: string;
  product_name?: string;
  name?: string;
  description?: string;
  category?: string;
  uom?: string;
  cost_price?: number;
  unit_price?: number;
  selling_price?: number;
  current_stock?: number;
  stock_quantity?: number;
  min_stock_alert?: number;
  location_warehouse?: string;
  is_active?: boolean;
}

export interface UpdateProductDTO extends Partial<CreateProductDTO> {}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  is_low_stock?: boolean;
}
