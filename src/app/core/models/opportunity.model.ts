export type OpportunityStatus = 'New' | 'Shortlisted' | 'In Progress' | 'Archived';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export interface Opportunity {
  id: number;
  company: string;
  role: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salaryRange: string;
  status: OpportunityStatus;
  matchScore: number;
  contactName: string;
  postingUrl: string;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface OpportunityRequest {
  company: string;
  role: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salaryRange: string;
  status: OpportunityStatus;
  matchScore: number;
  contactName: string;
  postingUrl: string;
  tags: string[];
  notes: string;
}
