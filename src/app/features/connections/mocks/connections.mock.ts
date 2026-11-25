import {
  Connection,
  ConnectionCategory,
  ConnectionStrength,
} from '../../../core/models/connection.model';

interface Seed {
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
  daysAgo: number;
}

const SEEDS: Seed[] = [
  {
    id: 1,
    firstName: 'Amelia',
    lastName: 'Chen',
    email: 'amelia.chen@example.com',
    company: 'Northstar Labs',
    jobTitle: 'Senior Product Designer',
    location: 'San Francisco, CA',
    linkedinProfileUrl: 'https://www.linkedin.com/in/amelia-chen',
    category: 'Employee',
    strength: 'Strong',
    tags: ['Design', 'Referral'],
    notes: 'Worked together on a design system project.',
    daysAgo: 4,
  },
  {
    id: 2,
    firstName: 'Marcus',
    lastName: 'Reed',
    email: 'marcus.reed@example.com',
    company: 'Cloudbridge',
    jobTitle: 'Engineering Manager',
    location: 'Austin, TX',
    linkedinProfileUrl: 'https://www.linkedin.com/in/marcus-reed',
    category: 'Hiring Manager',
    strength: 'Strong',
    tags: ['Engineering', 'Hiring'],
    notes: 'Hiring for platform roles each spring.',
    daysAgo: 9,
  },
  {
    id: 3,
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya.nair@example.com',
    company: 'Vertex Health',
    jobTitle: 'Talent Partner',
    location: 'New York, NY',
    linkedinProfileUrl: 'https://www.linkedin.com/in/priya-nair',
    category: 'Recruiter',
    strength: 'Moderate',
    tags: ['Healthcare', 'Recruiting'],
    notes: 'Handles analytics and product hiring.',
    daysAgo: 14,
  },
  {
    id: 4,
    firstName: 'Daniel',
    lastName: 'Ortiz',
    email: 'daniel.ortiz@example.com',
    company: 'Brightline',
    jobTitle: 'Staff Engineer',
    location: 'Remote',
    linkedinProfileUrl: 'https://www.linkedin.com/in/daniel-ortiz',
    category: 'Alumni',
    strength: 'Moderate',
    tags: ['Alumni', 'Engineering'],
    notes: 'Former colleague from the payments team.',
    daysAgo: 22,
  },
  {
    id: 5,
    firstName: 'Sofia',
    lastName: 'Berger',
    email: 'sofia.berger@example.com',
    company: 'Meridian Pay',
    jobTitle: 'Growth Lead',
    location: 'Chicago, IL',
    linkedinProfileUrl: 'https://www.linkedin.com/in/sofia-berger',
    category: 'Friend',
    strength: 'Strong',
    tags: ['Growth', 'Fintech'],
    notes: 'Happy to review outreach messages.',
    daysAgo: 31,
  },
  {
    id: 6,
    firstName: 'Noah',
    lastName: 'Williams',
    email: 'noah.williams@example.com',
    company: 'Northstar Labs',
    jobTitle: 'Data Scientist',
    location: 'San Francisco, CA',
    linkedinProfileUrl: 'https://www.linkedin.com/in/noah-williams',
    category: 'Employee',
    strength: 'Moderate',
    tags: ['Data', 'Referral'],
    notes: 'Can refer for data science openings.',
    daysAgo: 38,
  },
  {
    id: 7,
    firstName: 'Leila',
    lastName: 'Haddad',
    email: 'leila.haddad@example.com',
    company: 'Cloudbridge',
    jobTitle: 'Recruiting Coordinator',
    location: 'Austin, TX',
    linkedinProfileUrl: 'https://www.linkedin.com/in/leila-haddad',
    category: 'Recruiter',
    strength: 'Weak',
    tags: ['Recruiting'],
    notes: 'Met at a virtual hiring event.',
    daysAgo: 46,
  },
  {
    id: 8,
    firstName: 'Ethan',
    lastName: 'Brooks',
    email: 'ethan.brooks@example.com',
    company: 'Vertex Health',
    jobTitle: 'Chief of Staff',
    location: 'Boston, MA',
    linkedinProfileUrl: 'https://www.linkedin.com/in/ethan-brooks',
    category: 'Hiring Manager',
    strength: 'Moderate',
    tags: ['Operations'],
    notes: 'Discuss strategy roles occasionally.',
    daysAgo: 55,
  },
  {
    id: 9,
    firstName: 'Maya',
    lastName: 'Singh',
    email: 'maya.singh@example.com',
    company: 'Brightline',
    jobTitle: 'Product Lead',
    location: 'Remote',
    linkedinProfileUrl: 'https://www.linkedin.com/in/maya-singh',
    category: 'Employee',
    strength: 'Strong',
    tags: ['Product', 'Referral'],
    notes: 'Strong advocate for internal referrals.',
    daysAgo: 64,
  },
  {
    id: 10,
    firstName: 'Oliver',
    lastName: 'Grant',
    email: 'oliver.grant@example.com',
    company: 'Meridian Pay',
    jobTitle: 'Engineering Director',
    location: 'Chicago, IL',
    linkedinProfileUrl: 'https://www.linkedin.com/in/oliver-grant',
    category: 'Other',
    strength: 'Weak',
    tags: ['Networking'],
    notes: 'Connected through a professional group.',
    daysAgo: 78,
  },
];

export function createConnections(): Connection[] {
  return SEEDS.map(({ daysAgo, ...connection }) => ({
    ...connection,
    createdAt: daysAgoDate(daysAgo),
  }));
}

function daysAgoDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}
