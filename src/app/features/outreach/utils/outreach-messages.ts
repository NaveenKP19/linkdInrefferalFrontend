import { OutreachMessage, OutreachMessageKind } from '../../../core/models/outreach.model';

export const OUTREACH_INVITE_STATUSES = ['Not Sent', 'Sent', 'Accepted', 'Declined'];
export const OUTREACH_EMAIL_STATUSES = ['Draft', 'Queued', 'Sent'];
export const OUTREACH_MESSAGE_KINDS: OutreachMessageKind[] = [
  'invite',
  'referral',
  'follow-up',
  'greeting',
  'wishes',
  'email',
];

const KIND_LABELS: Record<OutreachMessageKind, string> = {
  invite: 'LinkedIn invite note',
  referral: 'Referral request',
  'follow-up': 'Follow-up',
  greeting: 'Greeting',
  wishes: 'Occasion wishes',
  email: 'Email message',
};

export function outreachMessageLabel(kind: OutreachMessageKind): string {
  return KIND_LABELS[kind];
}

export function generateOutreachMessage(message: OutreachMessage, kind: OutreachMessageKind): string {
  const firstName = message.contactName.trim().split(/\s+/)[0] || 'there';
  const company = message.company.trim() || 'your company';

  switch (kind) {
    case 'invite':
      return [
        `Hi ${firstName},`,
        '',
        `I came across your profile and noticed your work at ${company}. I’d love to connect and follow your career journey.`,
        '',
        'Best regards',
      ].join('\n');
    case 'referral':
      return [
        `Hi ${firstName},`,
        '',
        `Thank you for connecting. I’m currently exploring opportunities at ${company} and would really appreciate a referral if the fit feels right.`,
        '',
        'I’ve included my resume for context and would be glad to share more details about my experience.',
        '',
        'Thank you,',
      ].join('\n');
    case 'follow-up':
      return [
        `Hi ${firstName},`,
        '',
        `I wanted to gently follow up on my note about opportunities at ${company}. If there is a better person to speak with, I’d appreciate a pointer.`,
        '',
        'Thanks again,',
      ].join('\n');
    case 'greeting':
      return [
        `Hi ${firstName},`,
        '',
        `Hope you’re having a great week. I enjoy keeping in touch with professionals at ${company} and would love to hear what you’re working on.`,
        '',
        'Best,',
      ].join('\n');
    case 'wishes':
      return [
        `Hi ${firstName},`,
        '',
        `Wishing you continued success and a wonderful occasion ahead. It’s always good to connect with people doing great work at ${company}.`,
        '',
        'Warm regards,',
      ].join('\n');
    case 'email':
      return message.emailBody || [
        `Subject: Referral request for opportunities at ${company}`,
        '',
        `Hi ${firstName},`,
        '',
        'I hope you are doing well. I am exploring new opportunities and would appreciate a referral if a suitable role comes up.',
        '',
        'I have included my resume for quick context.',
        '',
        'Thank you,',
      ].join('\n');
  }
}
