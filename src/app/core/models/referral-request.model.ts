export type ReferralStatus =
  | 'Draft'
  | 'Ready for Review'
  | 'Sent'
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'No Response'
  | 'Cancelled';

export interface ReferralRequest {
  id: number;
  contactName: string;
  company: string;
  position: string;
  connectionId?: number;
  opportunityId?: number;
  requestDate: string;
  status: ReferralStatus;
  lastUpdated: string;
  followUpDate?: string;
  message: string;
  notes: string;
  tags: string[];
}

export interface ReferralRequestRequest {
  contactName: string;
  company: string;
  position: string;
  connectionId?: number;
  opportunityId?: number;
  requestDate: string;
  status: ReferralStatus;
  followUpDate?: string;
  message: string;
  notes: string;
  tags: string[];
}
