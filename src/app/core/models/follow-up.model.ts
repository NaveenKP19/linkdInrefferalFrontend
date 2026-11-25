export type FollowUpStatus = 'Due Today' | 'Overdue' | 'Upcoming' | 'Completed';
export type FollowUpPriority = 'High' | 'Medium' | 'Low';

export interface FollowUp {
  id: number;
  contactName: string;
  company: string;
  relatedRequestId?: number;
  dueDate: string;
  status: FollowUpStatus;
  priority: FollowUpPriority;
  message: string;
  notes: string;
  completedDate?: string;
}

export interface FollowUpRequest {
  contactName: string;
  company: string;
  relatedRequestId?: number;
  dueDate: string;
  priority: FollowUpPriority;
  message: string;
  notes: string;
}
