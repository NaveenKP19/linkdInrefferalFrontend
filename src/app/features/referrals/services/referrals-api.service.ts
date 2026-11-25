import { Injectable, computed } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import {
  ReferralRequest,
  ReferralRequestRequest,
} from '../../../core/models/referral-request.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class ReferralsApiService extends ApiResourceService<ReferralRequest, ReferralRequestRequest> {
  protected readonly path = 'referral-requests';

  readonly requests = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.requests();
    const sent = list.filter((item) =>
      ['Sent', 'Pending', 'Accepted', 'Rejected', 'No Response'].includes(item.status),
    ).length;
    const accepted = list.filter((item) => item.status === 'Accepted').length;

    return [
      {
        key: 'total',
        label: 'Total Requests',
        value: list.length,
        icon: 'bi-send',
        description: 'Requests in your tracker',
        tone: 'primary',
      },
      {
        key: 'sent',
        label: 'Sent',
        value: sent,
        icon: 'bi-envelope-paper',
        description: 'Requests shared with contacts',
        tone: 'info',
      },
      {
        key: 'accepted',
        label: 'Accepted',
        value: accepted,
        icon: 'bi-check-circle',
        description: 'Referrals confirmed',
        tone: 'success',
      },
      {
        key: 'response-rate',
        label: 'Response Rate',
        value: sent === 0 ? 0 : Math.round((accepted / sent) * 100),
        icon: 'bi-percent',
        description: 'Accepted out of sent requests',
        tone: 'warning',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }
}
