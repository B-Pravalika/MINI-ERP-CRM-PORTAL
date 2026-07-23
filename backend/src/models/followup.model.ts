export interface FollowupModel {
  id: string;
  customer_id: string;
  note: string;
  created_by?: string | null;
  created_at: Date;
}
