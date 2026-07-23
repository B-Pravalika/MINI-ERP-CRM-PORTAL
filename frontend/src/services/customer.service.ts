import { api } from "./api";

export interface Customer {
  id: string;
  code: string;
  company_name: string;
  contact_name?: string;
  email?: string;
  phone: string;
  credit_limit: number;
  status: "LEAD" | "PROSPECT" | "ACTIVE" | "INACTIVE";
  created_at: string;
}

export const getCustomers = async (search?: string, status?: string) => {
  const res: any = await api.get("/customers", { params: { search, status } });
  return res.data;
};

export const getCustomerById = async (id: string) => {
  const res: any = await api.get(`/customers/${id}`);
  return res.data;
};

export const createCustomer = async (data: Partial<Customer>) => {
  const res: any = await api.post("/customers", data);
  return res.data;
};

export const updateCustomer = async (id: string, data: Partial<Customer>) => {
  const res: any = await api.put(`/customers/${id}`, data);
  return res.data;
};

export const deleteCustomer = async (id: string) => {
  const res: any = await api.delete(`/customers/${id}`);
  return res.data;
};

export const addCustomerNote = async (id: string, note: string) => {
  const res: any = await api.post(`/customers/${id}/notes`, { note });
  return res.data;
};
