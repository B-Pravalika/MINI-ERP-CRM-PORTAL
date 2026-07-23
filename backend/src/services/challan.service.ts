import { challanModel } from "../models/challan.model";
import { CreateChallanDTO, ChallanQueryParams, ChallanStatus } from "../types/challan.types";

export class ChallanService {
  async getChallans(params: ChallanQueryParams) {
    return challanModel.findAll(params);
  }

  async listChallans(params: ChallanQueryParams) {
    return challanModel.findAll(params);
  }

  async getChallanById(id: string) {
    const challan = await challanModel.findById(id);
    if (!challan) {
      const error: any = new Error(`Sales Challan with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }
    return challan;
  }

  async getChallanDetails(id: string) {
    return this.getChallanById(id);
  }

  async createDraft(dto: CreateChallanDTO, userId?: string) {
    return challanModel.createDraft(dto, userId);
  }

  async createDraftChallan(dto: CreateChallanDTO, userId?: string) {
    return challanModel.createDraft(dto, userId);
  }

  async confirmChallan(id: string, status?: ChallanStatus, userId?: string) {
    return challanModel.confirmChallan(id, status, userId);
  }

  async cancelChallan(id: string, userId?: string) {
    return challanModel.cancelChallan(id, userId);
  }
}

export const challanService = new ChallanService();
