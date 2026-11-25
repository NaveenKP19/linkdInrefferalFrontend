export type TemplateCategory =
  | 'Referral Request'
  | 'Follow-up'
  | 'Thank You'
  | 'Custom';

export interface MessageTemplate {
  id: number;
  title: string;
  category: TemplateCategory;
  subject: string;
  body: string;
  variables: string[];
  isFavorite: boolean;
  tags: string[];
  updatedAt: string;
}

export interface MessageTemplateRequest {
  title: string;
  category: TemplateCategory;
  subject: string;
  body: string;
  variables: string[];
  isFavorite: boolean;
  tags: string[];
}
