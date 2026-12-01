export interface UserAccount {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  location: string;
  linkedinProfileUrl: string;
  active: boolean;
  passwordConfigured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccountRequest {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phoneNumber: string;
  location: string;
  linkedinProfileUrl: string;
}
