import { Campaign, CampaignStatus } from '../../../core/models/campaign.model';

interface Seed extends Omit<Campaign, 'createdAt' | 'scheduledDate' | 'startDate' | 'completedDate'> {
  createdDaysAgo: number;
  scheduledInDays?: number;
  startedDaysAgo?: number;
  completedDaysAgo?: number;
}

const SEEDS: Seed[] = [
  {
    id: 1,
    name: 'Design network outreach',
    description: 'Reach out to product design contacts about current openings.',
    status: 'Active',
    channel: 'LinkedIn Message',
    audience: 'Design contacts · 12 people',
    templateId: 1,
    startedDaysAgo: 5,
    sentCount: 9,
    responseCount: 4,
    tags: ['Design', 'Q4'],
    notes: 'Personalize each note before sending.',
    createdDaysAgo: 9,
  },
  {
    id: 2,
    name: 'Platform engineering follow-up',
    description: 'Second touch for platform engineering referrals.',
    status: 'Scheduled',
    channel: 'LinkedIn Message',
    audience: 'Engineering · 8 people',
    templateId: 2,
    scheduledInDays: 3,
    sentCount: 0,
    responseCount: 0,
    tags: ['Engineering'],
    notes: 'Start after the recruiter screen updates.',
    createdDaysAgo: 4,
  },
  {
    id: 3,
    name: 'Alumni check-in',
    description: 'Warm check-in with former colleagues.',
    status: 'Completed',
    channel: 'Manual',
    audience: 'Alumni · 15 people',
    startedDaysAgo: 24,
    completedDaysAgo: 10,
    sentCount: 15,
    responseCount: 7,
    tags: ['Alumni'],
    notes: 'Two conversations led to referrals.',
    createdDaysAgo: 30,
  },
  {
    id: 4,
    name: 'Healthcare analyst introductions',
    description: 'Request introductions for analyst roles in healthcare.',
    status: 'Draft',
    channel: 'Email',
    audience: 'Recruiters · 6 people',
    templateId: 3,
    sentCount: 0,
    responseCount: 0,
    tags: ['Healthcare', 'Analytics'],
    notes: 'Waiting on final message review.',
    createdDaysAgo: 2,
  },
  {
    id: 5,
    name: 'Leadership referrals',
    description: 'Target leadership contacts for staff and lead roles.',
    status: 'Active',
    channel: 'InMail',
    audience: 'Hiring managers · 5 people',
    sentCount: 5,
    responseCount: 2,
    tags: ['Leadership'],
    notes: 'Keep messages short and specific.',
    createdDaysAgo: 14,
  },
  {
    id: 6,
    name: 'Fintech growth network',
    description: 'Explore growth roles through the fintech network.',
    status: 'Cancelled',
    channel: 'Manual',
    audience: 'Growth contacts · 9 people',
    sentCount: 2,
    responseCount: 0,
    tags: ['Fintech'],
    notes: 'Paused after role priorities changed.',
    createdDaysAgo: 18,
  },
  {
    id: 7,
    name: 'Data science warm intros',
    description: 'Coordinate warm introductions for data science roles.',
    status: 'Scheduled',
    channel: 'LinkedIn Message',
    audience: 'Data contacts · 7 people',
    scheduledInDays: 7,
    sentCount: 0,
    responseCount: 0,
    tags: ['Data'],
    notes: 'Confirm timing with Noah first.',
    createdDaysAgo: 1,
  },
];

export function createCampaigns(): Campaign[] {
  return SEEDS.map(
    ({
      createdDaysAgo,
      scheduledInDays,
      startedDaysAgo,
      completedDaysAgo,
      ...campaign
    }): Campaign => ({
      ...campaign,
      createdAt: daysFromToday(-createdDaysAgo),
      ...(scheduledInDays !== undefined ? { scheduledDate: daysFromToday(scheduledInDays) } : {}),
      ...(startedDaysAgo !== undefined ? { startDate: daysFromToday(-startedDaysAgo) } : {}),
      ...(completedDaysAgo !== undefined
        ? { completedDate: daysFromToday(-completedDaysAgo) }
        : {}),
    }),
  );
}

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export const CAMPAIGN_STATUSES: CampaignStatus[] = [
  'Draft',
  'Scheduled',
  'Active',
  'Completed',
  'Cancelled',
];
