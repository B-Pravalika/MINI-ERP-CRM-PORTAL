import { customerModel } from "../models/customer.model";
import { CreateCustomerDTO, UpdateCustomerDTO, CustomerQueryParams } from "../types/customer.types";

export class CustomerService {
  async getCustomers(params: CustomerQueryParams) {
    return customerModel.findAll(params);
  }

  async listCustomers(params: CustomerQueryParams) {
    return customerModel.findAll(params);
  }

  async getCustomerById(id: string) {
    const customer = await customerModel.findById(id);
    if (!customer) {
      const error: any = new Error(`Customer with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }
    return customer;
  }

  async getCustomerDetails(id: string) {
    return this.getCustomerById(id);
  }

  async createCustomer(dto: CreateCustomerDTO) {
    if (dto.code) {
      const existing = await customerModel.findByCode(dto.code);
      if (existing) {
        const error: any = new Error(`Customer code '${dto.code}' already exists`);
        error.statusCode = 409;
        throw error;
      }
    }
    return customerModel.create(dto);
  }

  async updateCustomer(id: string, dto: UpdateCustomerDTO) {
    await this.getCustomerById(id);
    return customerModel.update(id, dto);
  }

  async deleteCustomer(id: string) {
    await this.getCustomerById(id);
    return customerModel.delete(id);
  }

  async addNote(customerId: string, note: string, userId?: string) {
    await this.getCustomerById(customerId);
    return customerModel.addNote(customerId, note, userId);
  }

  async addFollowUpNote(customerId: string, note: string, userId?: string) {
    return this.addNote(customerId, note, userId);
  }

  async getNotes(customerId: string) {
    await this.getCustomerById(customerId);
    return customerModel.getNotes(customerId);
  }

  async getFollowUpNotes(customerId: string) {
    return this.getNotes(customerId);
  }
}

export const customerService = new CustomerService();
