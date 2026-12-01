export type ConnectionCategory =
  | 'Employee'
  | 'Recruiter'
  | 'Hiring Manager'
  | 'Alumni'
  | 'Friend'
  | 'Other';

export type ConnectionStrength = 'Strong' | 'Moderate' | 'Weak';

export interface Connection {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  jobTitle: string;
  location: string;
  linkedinProfileUrl: string;
  category: ConnectionCategory;
  strength: ConnectionStrength;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface ConnectionRequest {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  jobTitle: string;
  location: string;
  linkedinProfileUrl: string;
  category: ConnectionCategory;
  strength: ConnectionStrength;
  tags: string[];
  notes: string;
}

export interface ConnectionImportError {
  row: number;
  message: string;
}

export interface ConnectionImportResponse {
  imported: number;
  skipped: number;
  errors: ConnectionImportError[];
}
