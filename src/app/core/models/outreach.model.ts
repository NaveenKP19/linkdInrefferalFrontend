export type OutreachInviteStatus = 'Not Sent' | 'Sent' | 'Accepted' | 'Declined' | string;
export type OutreachEmailStatus = 'Draft' | 'Queued' | 'Sent' | string;

export interface OutreachMessage {
  id: number;
  connectionId: number | null;
  contactName: string;
  company: string;
  profileUrl: string;
  email: string;
  inviteStatus: OutreachInviteStatus;
  inviteNote: string;
  referralMessage: string;
  inviteSentAt: string | null;
  acceptedAt: string | null;
  lastContactedAt: string | null;
  nextFollowUpAt: string | null;
  emailSubject: string;
  emailBody: string;
  emailStatus: OutreachEmailStatus;
  emailSentAt: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachRequest {
  connectionId: number | null;
  contactName: string;
  company: string;
  profileUrl: string;
  email: string;
  inviteStatus: OutreachInviteStatus;
  inviteNote: string;
  referralMessage: string;
  inviteSentAt: string | null;
  acceptedAt: string | null;
  lastContactedAt: string | null;
  nextFollowUpAt: string | null;
  emailSubject: string;
  emailBody: string;
  emailStatus: OutreachEmailStatus;
  emailSentAt: string | null;
  notes: string;
}

export type OutreachMessageKind =
  | 'invite'
  | 'referral'
  | 'follow-up'
  | 'greeting'
  | 'wishes'
  | 'email';
