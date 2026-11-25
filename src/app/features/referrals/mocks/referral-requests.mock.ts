import { ReferralRequest, ReferralStatus } from '../../../core/models/referral-request.model';

interface Seed extends Omit<ReferralRequest, 'requestDate' | 'lastUpdated' | 'followUpDate'> {
  requestDaysAgo: number;
  updatedDaysAgo: number;
  followUpInDays?: number;
}

const SEEDS: Seed[] = [
  {
    id: 1,
    contactName: 'Amelia Chen',
    company: 'Northstar Labs',
    position: 'Senior Product Designer',
    connectionId: 1,
    opportunityId: 1,
    requestDaysAgo: 2,
    updatedDaysAgo: 0,
    followUpInDays: 3,
    status: 'Sent',
    message:
      'Hi Amelia, I noticed the Senior Product Designer role at Northstar Labs. It aligns closely with my work on design systems. Would you be comfortable referring me?',
    notes: 'Referral sent after our conversation.',
    tags: ['Design', 'Referral'],
  },
  {
    id: 2,
    contactName: 'Marcus Reed',
    company: 'Cloudbridge',
    position: 'Platform Engineer',
    connectionId: 2,
    opportunityId: 2,
    requestDaysAgo: 6,
    updatedDaysAgo: 1,
    followUpInDays: 2,
    status: 'Pending',
    message:
      'Hi Marcus, I am interested in the Platform Engineer opening. Given your experience on the team, would you be open to referring me?',
    notes: 'Waiting for an update.',
    tags: ['Engineering'],
  },
  {
    id: 3,
    contactName: 'Daniel Ortiz',
    company: 'Brightline',
    position: 'Staff Engineer',
    connectionId: 4,
    opportunityId: 4,
    requestDaysAgo: 11,
    updatedDaysAgo: 3,
    status: 'Accepted',
    message:
      'Hi Daniel, I saw the Staff Engineer role at Brightline. I would really appreciate a referral if you think I am a good fit.',
    notes: 'Daniel submitted the referral.',
    tags: ['Engineering', 'Leadership'],
  },
  {
    id: 4,
    contactName: 'Priya Nair',
    company: 'Vertex Health',
    position: 'Product Analyst',
    connectionId: 3,
    opportunityId: 3,
    requestDaysAgo: 14,
    updatedDaysAgo: 5,
    followUpInDays: 1,
    status: 'Ready for Review',
    message:
      'Hi Priya, I am exploring the Product Analyst role at Vertex Health. Would you be able to refer me or point me to the right person?',
    notes: 'Draft ready to review.',
    tags: ['Analytics'],
  },
  {
    id: 5,
    contactName: 'Sofia Berger',
    company: 'Meridian Pay',
    position: 'Growth Marketing Manager',
    connectionId: 5,
    opportunityId: 5,
    requestDaysAgo: 19,
    updatedDaysAgo: 12,
    status: 'No Response',
    message:
      'Hi Sofia, I am interested in the Growth Marketing Manager role. Would you be comfortable referring me?',
    notes: 'Follow up once more next week.',
    tags: ['Growth'],
  },
  {
    id: 6,
    contactName: 'Noah Williams',
    company: 'Northstar Labs',
    position: 'Data Scientist',
    connectionId: 6,
    opportunityId: 6,
    requestDaysAgo: 24,
    updatedDaysAgo: 20,
    status: 'Rejected',
    message:
      'Hi Noah, I would love to be considered for the Data Scientist role. Would a referral be possible?',
    notes: 'Role paused internally.',
    tags: ['Data'],
  },
  {
    id: 7,
    contactName: 'Maya Singh',
    company: 'Brightline',
    position: 'Product Lead',
    requestDaysAgo: 28,
    updatedDaysAgo: 8,
    status: 'Draft',
    message:
      'Hi Maya, I am exploring product leadership roles and would value your perspective on the opening at Brightline.',
    notes: 'Personalize before sending.',
    tags: ['Product'],
  },
  {
    id: 8,
    contactName: 'Leila Haddad',
    company: 'Cloudbridge',
    position: 'Technical Program Manager',
    connectionId: 7,
    opportunityId: 7,
    requestDaysAgo: 33,
    updatedDaysAgo: 15,
    status: 'Cancelled',
    message:
      'Hi Leila, would you be able to refer me for the Technical Program Manager contract?',
    notes: 'Withdrawn after schedule change.',
    tags: ['Program'],
  },
];

export function createReferralRequests(): ReferralRequest[] {
  return SEEDS.map(
    ({ requestDaysAgo, updatedDaysAgo, followUpInDays, ...request }): ReferralRequest => ({
      ...request,
      requestDate: daysFromToday(-requestDaysAgo),
      lastUpdated: daysFromToday(-updatedDaysAgo),
      ...(followUpInDays !== undefined ? { followUpDate: daysFromToday(followUpInDays) } : {}),
    }),
  );
}

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export const REFERRAL_STATUSES: ReferralStatus[] = [
  'Draft',
  'Ready for Review',
  'Sent',
  'Pending',
  'Accepted',
  'Rejected',
  'No Response',
  'Cancelled',
];
