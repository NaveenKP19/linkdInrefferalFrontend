import { FollowUp, FollowUpPriority } from '../../../core/models/follow-up.model';

interface Seed extends Omit<FollowUp, 'dueDate' | 'status' | 'completedDate'> {
  dueInDays: number;
  completedDaysAgo?: number;
}

const SEEDS: Seed[] = [
  {
    id: 1,
    contactName: 'Amelia Chen',
    company: 'Northstar Labs',
    relatedRequestId: 1,
    dueInDays: 0,
    priority: 'High',
    message: 'Check whether the design referral was received.',
    notes: 'Keep it short and friendly.',
  },
  {
    id: 2,
    contactName: 'Marcus Reed',
    company: 'Cloudbridge',
    relatedRequestId: 2,
    dueInDays: 2,
    priority: 'High',
    message: 'Ask for an update on the platform engineer process.',
    notes: 'Mention the technical screen timing.',
  },
  {
    id: 3,
    contactName: 'Priya Nair',
    company: 'Vertex Health',
    relatedRequestId: 4,
    dueInDays: -3,
    priority: 'Medium',
    message: 'Confirm whether Priya can review the referral message.',
    notes: 'Overdue; send a light nudge.',
  },
  {
    id: 4,
    contactName: 'Sofia Berger',
    company: 'Meridian Pay',
    relatedRequestId: 5,
    dueInDays: 5,
    priority: 'Low',
    message: 'Close the loop after no response.',
    notes: 'No pressure; leave the door open.',
  },
  {
    id: 5,
    contactName: 'Daniel Ortiz',
    company: 'Brightline',
    relatedRequestId: 3,
    dueInDays: -6,
    completedDaysAgo: 1,
    priority: 'Medium',
    message: 'Thank Daniel for submitting the referral.',
    notes: 'Completed with a warm note.',
  },
  {
    id: 6,
    contactName: 'Maya Singh',
    company: 'Brightline',
    dueInDays: 7,
    priority: 'Medium',
    message: 'Reconnect after the product leadership application.',
    notes: 'Networking, not a direct ask.',
  },
  {
    id: 7,
    contactName: 'Leila Haddad',
    company: 'Cloudbridge',
    relatedRequestId: 8,
    dueInDays: 1,
    priority: 'High',
    message: 'Confirm the recruiting coordinator introduction.',
    notes: 'Check calendar availability.',
  },
];

export function createFollowUps(): FollowUp[] {
  return SEEDS.map(({ dueInDays, completedDaysAgo, ...followUp }) => ({
    ...followUp,
    dueDate: daysFromToday(dueInDays),
    status: 'Upcoming',
    ...(completedDaysAgo !== undefined
      ? { completedDate: daysFromToday(-completedDaysAgo) }
      : {}),
  }));
}

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export const FOLLOW_UP_PRIORITIES: FollowUpPriority[] = ['High', 'Medium', 'Low'];
