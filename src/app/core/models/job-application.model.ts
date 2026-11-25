export type ApplicationStatus =
  | 'Applied'
  | 'Phone Screen'
  | 'Interviewing'
  | 'Offered'
  | 'Rejected'
  | 'Withdrawn'
  | 'Closed';

export interface JobApplication {
  id: number;
  company: string;
  role: string;
  location: string;
  status: ApplicationStatus;
  appliedDate: string;
  lastUpdated: string;
  referralRequestId?: number;
  salaryRange: string;
  postingUrl: string;
  notes: string;
  tags: string[];
}

export interface JobApplicationRequest {
  company: string;
  role: string;
  location: string;
  status: ApplicationStatus;
  appliedDate: string;
  referralRequestId?: number;
  salaryRange: string;
  postingUrl: string;
  notes: string;
  tags: string[];
}
