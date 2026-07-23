export type CustomerStatus = "Lead" | "Active" | "Inactive" | "PROSPECT" | "LEAD" | "ACTIVE" | "INACTIVE";
export type CustomerType = "Retail" | "Wholesale" | "Distributor";

export interface Customer {
  id: string;
  code: string;
  customer_name: string;
  business_name: string;
  mobile_number: string;
  email?: string | null;
  gst_number?: string | null;
  customer_type: CustomerType;
  address: string;
  shipping_address?: string | null;
  credit_limit: number;
  status: CustomerStatus;
  followup_date?: string | Date | null;
  notes?: string | null;

  // Legacy field aliases
  company_name?: string;
  contact_name?: string;
  phone?: string;
  tax_id?: string;
  billing_address?: string;

  created_at: Date;
  updated_at: Date;
}

export interface CustomerNote {
  id: string;
  customer_id: string;
  note: string;
  created_by?: string | null;
  creator_name?: string | null;
  created_at: Date;
}

export interface CreateCustomerDTO {
  code?: string;
  customer_name?: string;
  business_name?: string;
  mobile_number?: string;
  email?: string;
  gst_number?: string;
  customer_type?: CustomerType;
  address?: string;
  shipping_address?: string;
  credit_limit?: number;
  status?: CustomerStatus;
  followup_date?: string;
  notes?: string;

  // Legacy field aliases
  company_name?: string;
  contact_name?: string;
  phone?: string;
  tax_id?: string;
  billing_address?: string;
}

export interface UpdateCustomerDTO extends Partial<CreateCustomerDTO> {}

export interface CustomerQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface CustomerDetailResponse extends Customer {
  activity_notes: CustomerNote[];
  total_challans_count: number;
  total_order_value: number;
}
