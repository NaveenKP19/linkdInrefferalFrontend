import { JobApplication, ApplicationStatus } from '../../../core/models/job-application.model';

interface Seed extends Omit<JobApplication, 'appliedDate' | 'lastUpdated'> {
  appliedDaysAgo: number;
  updatedDaysAgo: number;
}

const SEEDS: Seed[] = [
  {
    id: 1,
    company: 'Northstar Labs',
    role: 'Senior Product Designer',
    location: 'San Francisco, CA',
    status: 'Interviewing',
    appliedDaysAgo: 9,
    updatedDaysAgo: 1,
    referralRequestId: 1,
    salaryRange: '$150k - $185k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Second-round interview scheduled.',
    tags: ['Design', 'Referred'],
  },
  {
    id: 2,
    company: 'Cloudbridge',
    role: 'Platform Engineer',
    location: 'Remote',
    status: 'Phone Screen',
    appliedDaysAgo: 6,
    updatedDaysAgo: 2,
    referralRequestId: 2,
    salaryRange: '$140k - $175k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Recruiter screen complete; technical screen pending.',
    tags: ['Engineering', 'Referred'],
  },
  {
    id: 3,
    company: 'Brightline',
    role: 'Staff Engineer',
    location: 'Remote',
    status: 'Offered',
    appliedDaysAgo: 18,
    updatedDaysAgo: 3,
    referralRequestId: 3,
    salaryRange: '$180k - $220k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Offer received; reviewing terms.',
    tags: ['Engineering', 'Leadership'],
  },
  {
    id: 4,
    company: 'Vertex Health',
    role: 'Product Analyst',
    location: 'New York, NY',
    status: 'Applied',
    appliedDaysAgo: 4,
    updatedDaysAgo: 4,
    salaryRange: '$105k - $130k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Application submitted directly.',
    tags: ['Analytics'],
  },
  {
    id: 5,
    company: 'Meridian Pay',
    role: 'Growth Marketing Manager',
    location: 'Chicago, IL',
    status: 'Rejected',
    appliedDaysAgo: 26,
    updatedDaysAgo: 14,
    salaryRange: '$120k - $145k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Decision received; ask for feedback later.',
    tags: ['Growth'],
  },
  {
    id: 6,
    company: 'Brightline',
    role: 'Product Lead',
    location: 'Remote',
    status: 'Applied',
    appliedDaysAgo: 2,
    updatedDaysAgo: 2,
    salaryRange: '$160k - $195k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Referred by Maya; application submitted.',
    tags: ['Product'],
  },
  {
    id: 7,
    company: 'Cloudbridge',
    role: 'Technical Program Manager',
    location: 'Remote',
    status: 'Withdrawn',
    appliedDaysAgo: 34,
    updatedDaysAgo: 20,
    salaryRange: '$90 - $110/hr',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Withdrawn after contract terms changed.',
    tags: ['Program', 'Contract'],
  },
  {
    id: 8,
    company: 'Northstar Labs',
    role: 'Data Scientist',
    location: 'San Francisco, CA',
    status: 'Closed',
    appliedDaysAgo: 41,
    updatedDaysAgo: 30,
    salaryRange: '$160k - $200k',
    postingUrl: 'https://www.linkedin.com/jobs/',
    notes: 'Role closed; connection remains warm.',
    tags: ['Data'],
  },
];

export function createJobApplications(): JobApplication[] {
  return SEEDS.map(
    ({ appliedDaysAgo, updatedDaysAgo, ...application }): JobApplication => ({
      ...application,
      appliedDate: daysFromToday(-appliedDaysAgo),
      lastUpdated: daysFromToday(-updatedDaysAgo),
    }),
  );
}

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Phone Screen',
  'Interviewing',
  'Offered',
  'Rejected',
  'Withdrawn',
  'Closed',
];
