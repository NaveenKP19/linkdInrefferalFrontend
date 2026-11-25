import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';

interface Faq {
  question: string;
  answer: string;
  category: string;
}

@Component({
  selector: 'app-help-page',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './help-page.component.html',
  styleUrl: './help-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpPageComponent {
  readonly search = signal('');

  readonly faqs: Faq[] = [
    {
      category: 'Getting started',
      question: 'How do I create my first referral request?',
      answer:
        'Open Referral Requests and choose “New request.” You can start from a connection or an opportunity so the contact and company fields are prefilled. Save the request, then review it before sending.',
    },
    {
      category: 'Getting started',
      question: 'What is the difference between an opportunity and an application?',
      answer:
        'An opportunity is a role you may want a referral for. An application is a role you have actually applied to. You can link an application back to a referral request when relevant.',
    },
    {
      category: 'Outreach',
      question: 'Does ReferLink send messages automatically?',
      answer:
        'No. This build does not automate outreach. Templates and campaigns help you prepare and copy a personalized message, and you review every message before sending it yourself.',
    },
    {
      category: 'Outreach',
      question: 'How do template variables work?',
      answer:
        'Templates use placeholders such as {{firstName}} and {{company}}. The preview replaces them with sample values so you can check the wording before copying it.',
    },
    {
      category: 'Follow-ups',
      question: 'How are follow-up statuses calculated?',
      answer:
        'A follow-up is Due Today when its date is today, Overdue when the date has passed, Upcoming when it is later, and Completed once you mark it done.',
    },
    {
      category: 'Analytics',
      question: 'Where do analytics numbers come from?',
      answer:
        'Analytics is calculated by the backend from your saved connections, opportunities, referral requests, applications, and follow-ups.',
    },
    {
      category: 'Account',
      question: 'Are authentication and support endpoints connected?',
      answer:
        'Sign in and registration use the backend authentication API. Password reset and support endpoints are not configured in this build.',
    },
  ];

  readonly categories = [...new Set(this.faqs.map((faq) => faq.category))];

  readonly filteredFaqs = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) {
      return this.faqs;
    }

    return this.faqs.filter((faq) =>
      `${faq.category} ${faq.question} ${faq.answer}`.toLowerCase().includes(term),
    );
  });

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  clearSearch(): void {
    this.search.set('');
  }
}
