export type CampaignStatus = 'Draft' | 'Scheduled' | 'Active' | 'Completed' | 'Cancelled';
export type CampaignChannel = 'LinkedIn Message' | 'Email' | 'InMail' | 'Manual';

export interface Campaign {
  id: number;
  name: string;
  description: string;
  status: CampaignStatus;
  channel: CampaignChannel;
  audience: string;
  templateId?: number;
  scheduledDate?: string;
  startDate?: string;
  completedDate?: string;
  sentCount: number;
  responseCount: number;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface CampaignRequest {
  name: string;
  description: string;
  status: CampaignStatus;
  channel: CampaignChannel;
  audience: string;
  templateId?: number;
  scheduledDate?: string;
  startDate?: string;
  completedDate?: string;
  sentCount: number;
  responseCount: number;
  tags: string[];
  notes: string;
}
