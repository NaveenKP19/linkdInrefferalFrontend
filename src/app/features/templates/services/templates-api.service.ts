import { Injectable, computed } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import {
  MessageTemplate,
  MessageTemplateRequest,
} from '../../../core/models/message-template.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class TemplatesApiService extends ApiResourceService<MessageTemplate, MessageTemplateRequest> {
  protected readonly path = 'message-templates';

  readonly templates = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.templates();

    return [
      {
        key: 'total',
        label: 'Templates',
        value: list.length,
        icon: 'bi-chat-left-text',
        description: 'Reusable message drafts',
        tone: 'primary',
      },
      {
        key: 'favorites',
        label: 'Favorites',
        value: list.filter((template) => template.isFavorite).length,
        icon: 'bi-star',
        description: 'Quick-access messages',
        tone: 'warning',
      },
      {
        key: 'referral',
        label: 'Referral Requests',
        value: list.filter((template) => template.category === 'Referral Request').length,
        icon: 'bi-send',
        description: 'First-touch referrals',
        tone: 'info',
      },
      {
        key: 'follow-up',
        label: 'Follow-ups',
        value: list.filter((template) => template.category === 'Follow-up').length,
        icon: 'bi-clock-history',
        description: 'Second-touch messages',
        tone: 'success',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }

  toggleFavorite(id: number): void {
    const current = this.get(id);
    if (!current) {
      return;
    }
    this.patch(
      this.http.patch<MessageTemplate>(`${this.url}/${id}/favorite`, {
        isFavorite: !current.isFavorite,
      }),
    );
  }
}
