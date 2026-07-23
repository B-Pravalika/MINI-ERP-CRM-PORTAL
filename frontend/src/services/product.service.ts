import { api } from "./api";

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  uom: string;
  cost_price: number;
  selling_price: number;
  stock_quantity: number;
  min_stock_alert: number;
}

export const getProducts = async (search?: string, category?: string) => {
  const res: any = await api.get("/products", { params: { search, category } });
  return res.data;
};

export const createProduct = async (data: Partial<Product>) => {
  const res: any = await api.post("/products", data);
  return res.data;
};

export const updateProduct = async (id: string, data: Partial<Product>) => {
  const res: any = await api.put(`/products/${id}`, data);
  return res.data;
};

export const deleteProduct = async (id: string) => {
  const res: any = await api.delete(`/products/${id}`);
  return res.data;
};
