import { MessageTemplate, TemplateCategory } from '../../../core/models/message-template.model';

interface Seed extends Omit<MessageTemplate, 'updatedAt'> {
  updatedDaysAgo: number;
}

const SEEDS: Seed[] = [
  {
    id: 1,
    title: 'Referral request — warm connection',
    category: 'Referral Request',
    subject: 'Quick question about a role at {{company}}',
    body: `Hi {{contact}},

I hope you're doing well. I noticed the {{role}} opening at {{company}}, and it lines up closely with the work we did together.

Would you be comfortable referring me? I'd be happy to send my resume and a short summary you can forward.

Thanks either way,
{{sender}}`,
    variables: ['contact', 'company', 'role', 'sender'],
    isFavorite: true,
    tags: ['Warm', 'Referral'],
    updatedDaysAgo: 2,
  },
  {
    id: 2,
    title: 'Referral request — recruiter',
    category: 'Referral Request',
    subject: 'Interest in {{role}} at {{company}}',
    body: `Hi {{contact}},

I'm interested in the {{role}} role at {{company}}. My background in {{focus}} seems like a strong fit.

Could you let me know if referrals are welcome for this position? Happy to share my resume.

Best,
{{sender}}`,
    variables: ['contact', 'role', 'company', 'focus', 'sender'],
    isFavorite: false,
    tags: ['Recruiter'],
    updatedDaysAgo: 5,
  },
  {
    id: 3,
    title: 'Follow-up — gentle nudge',
    category: 'Follow-up',
    subject: 'Following up on {{role}}',
    body: `Hi {{contact}},

I wanted to gently follow up on my referral request for {{role}} at {{company}}. I understand things get busy, so no pressure at all.

If now isn't a good time, I completely understand.

Thanks again,
{{sender}}`,
    variables: ['contact', 'role', 'company', 'sender'],
    isFavorite: true,
    tags: ['Follow-up'],
    updatedDaysAgo: 8,
  },
  {
    id: 4,
    title: 'Follow-up — after no response',
    category: 'Follow-up',
    subject: 'Closing the loop on {{company}}',
    body: `Hi {{contact}},

I haven't heard back yet, so I'll assume the timing isn't right and close the loop on my request.

Thank you for considering it. I'd still love to stay connected.

All the best,
{{sender}}`,
    variables: ['contact', 'company', 'sender'],
    isFavorite: false,
    tags: ['Follow-up', 'Close'],
    updatedDaysAgo: 12,
  },
  {
    id: 5,
    title: 'Thank you — referral submitted',
    category: 'Thank You',
    subject: 'Thank you for the referral',
    body: `Hi {{contact}},

Thank you so much for referring me for {{role}} at {{company}}. I really appreciate you taking the time.

I'll keep you posted on what happens next.

Warmly,
{{sender}}`,
    variables: ['contact', 'role', 'company', 'sender'],
    isFavorite: true,
    tags: ['Gratitude'],
    updatedDaysAgo: 15,
  },
  {
    id: 6,
    title: 'Thank you — interview update',
    category: 'Thank You',
    subject: 'Update on the {{role}} process',
    body: `Hi {{contact}},

Quick update: I've moved forward in the {{role}} process at {{company}}. Thank you again for helping make that happen.

I'll let you know how it goes.

Best,
{{sender}}`,
    variables: ['contact', 'role', 'company', 'sender'],
    isFavorite: false,
    tags: ['Gratitude', 'Update'],
    updatedDaysAgo: 20,
  },
  {
    id: 7,
    title: 'Custom — alumni check-in',
    category: 'Custom',
    subject: 'Catching up, {{contact}}',
    body: `Hi {{contact}},

It's been a while since we worked together. I'm currently exploring new opportunities and would love to hear what you've been up to at {{company}}.

No ask at all — just happy to reconnect.

Cheers,
{{sender}}`,
    variables: ['contact', 'company', 'sender'],
    isFavorite: false,
    tags: ['Alumni', 'Networking'],
    updatedDaysAgo: 24,
  },
];

export function createMessageTemplates(): MessageTemplate[] {
  return SEEDS.map(({ updatedDaysAgo, ...template }) => ({
    ...template,
    updatedAt: daysAgoDate(updatedDaysAgo),
  }));
}

function daysAgoDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Referral Request',
  'Follow-up',
  'Thank You',
  'Custom',
];
