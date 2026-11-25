import { Injectable, computed } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import { Campaign, CampaignRequest } from '../../../core/models/campaign.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class CampaignsApiService extends ApiResourceService<Campaign, CampaignRequest> {
  protected readonly path = 'campaigns';

  readonly campaigns = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.campaigns();
    const sent = list.reduce((total, campaign) => total + campaign.sentCount, 0);
    const responses = list.reduce((total, campaign) => total + campaign.responseCount, 0);

    return [
      {
        key: 'total',
        label: 'Campaigns',
        value: list.length,
        icon: 'bi-megaphone',
        description: 'Planned outreach campaigns',
        tone: 'primary',
      },
      {
        key: 'active',
        label: 'Active',
        value: list.filter((campaign) => campaign.status === 'Active').length,
        icon: 'bi-lightning',
        description: 'Currently running',
        tone: 'info',
      },
      {
        key: 'scheduled',
        label: 'Scheduled',
        value: list.filter((campaign) => campaign.status === 'Scheduled').length,
        icon: 'bi-calendar-check',
        description: 'Planned for later',
        tone: 'warning',
      },
      {
        key: 'response-rate',
        label: 'Response Rate',
        value: sent === 0 ? 0 : Math.round((responses / sent) * 100),
        icon: 'bi-percent',
        description: 'Responses across campaigns',
        tone: 'success',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }
}
