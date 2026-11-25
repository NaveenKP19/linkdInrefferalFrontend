export type TimeRange = '7d' | '30d' | '3m' | '6m' | 'ytd';

export type StatTone =
  | 'primary'
  | 'success'
  | 'warning'
  | 'info'
  | 'danger'
  | 'neutral';

export interface DashboardStat {
  key: string;
  label: string;
  value: string | number;
  icon: string;
  description: string;
  tone: StatTone;
}

export interface ActivityPoint {
  date: string;
  label: string;
  requests: number;
  responses: number;
  referrals: number;
}

export interface StatusSlice {
  label: string;
  value: number;
  color: string;
}

export interface RecentReferral {
  id: number;
  contactName: string;
  company: string;
  position: string;
  requestDate: string;
  status: string;
  lastUpdated: string;
}

export interface UpcomingFollowUp {
  id: number;
  contactName: string;
  company: string;
  followUpDate: string;
  message: string;
  status: string;
}

export interface CompanyInsight {
  company: string;
  opportunities: number;
  requests: number;
  applications: number;
}

export interface FunnelStep {
  label: string;
  value: number;
  width: number;
}
