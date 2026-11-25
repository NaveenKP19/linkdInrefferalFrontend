import { Injectable, computed } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import { Opportunity, OpportunityRequest } from '../../../core/models/opportunity.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class OpportunitiesApiService extends ApiResourceService<Opportunity, OpportunityRequest> {
  protected readonly path = 'opportunities';

  readonly opportunities = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.opportunities();

    return [
      {
        key: 'total',
        label: 'Total Opportunities',
        value: list.length,
        icon: 'bi-briefcase',
        description: 'Roles in your pipeline',
        tone: 'primary',
      },
      {
        key: 'active',
        label: 'Active',
        value: list.filter((item) => item.status !== 'Archived').length,
        icon: 'bi-lightning',
        description: 'Opportunities still in play',
        tone: 'info',
      },
      {
        key: 'strong-match',
        label: 'Strong Matches',
        value: list.filter((item) => item.matchScore >= 85).length,
        icon: 'bi-stars',
        description: 'Fit score of 85 or higher',
        tone: 'success',
      },
      {
        key: 'in-progress',
        label: 'In Progress',
        value: list.filter((item) => item.status === 'In Progress').length,
        icon: 'bi-hourglass-split',
        description: 'Referrals moving forward',
        tone: 'warning',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }
}
