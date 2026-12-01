export type NotificationType =
  | 'FOLLOW_UP_REMINDER'
  | 'REFERRAL_STATUS'
  | 'APPLICATION_STATUS';

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string | null;
  read: boolean;
  readAt?: string | null;
  createdAt: string;
}
