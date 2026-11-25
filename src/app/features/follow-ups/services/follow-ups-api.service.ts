import { Injectable, computed } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import { FollowUp, FollowUpRequest } from '../../../core/models/follow-up.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class FollowUpsApiService extends ApiResourceService<FollowUp, FollowUpRequest> {
  protected readonly path = 'follow-ups';

  readonly followUps = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.followUps();

    return [
      {
        key: 'due-today',
        label: 'Due Today',
        value: list.filter((item) => item.status === 'Due Today').length,
        icon: 'bi-calendar-day',
        description: 'Need attention today',
        tone: 'warning',
      },
      {
        key: 'overdue',
        label: 'Overdue',
        value: list.filter((item) => item.status === 'Overdue').length,
        icon: 'bi-exclamation-triangle',
        description: 'Past the planned date',
        tone: 'danger',
      },
      {
        key: 'upcoming',
        label: 'Upcoming',
        value: list.filter((item) => item.status === 'Upcoming').length,
        icon: 'bi-clock-history',
        description: 'Scheduled ahead',
        tone: 'info',
      },
      {
        key: 'completed',
        label: 'Completed',
        value: list.filter((item) => item.status === 'Completed').length,
        icon: 'bi-check-circle',
        description: 'Finished follow-ups',
        tone: 'success',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }

  complete(id: number): void {
    this.patch(this.http.patch<FollowUp>(`${this.url}/${id}/complete`, {}));
  }

  reopen(id: number): void {
    this.patch(this.http.patch<FollowUp>(`${this.url}/${id}/reopen`, {}));
  }
}
