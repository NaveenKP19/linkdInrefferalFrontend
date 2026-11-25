import { Injectable, computed } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import {
  JobApplication,
  JobApplicationRequest,
} from '../../../core/models/job-application.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class ApplicationsApiService extends ApiResourceService<JobApplication, JobApplicationRequest> {
  protected readonly path = 'job-applications';

  readonly applications = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.applications();

    return [
      {
        key: 'total',
        label: 'Total Applications',
        value: list.length,
        icon: 'bi-file-earmark-text',
        description: 'Applications in your tracker',
        tone: 'primary',
      },
      {
        key: 'active',
        label: 'Active',
        value: list.filter((item) =>
          ['Applied', 'Phone Screen', 'Interviewing', 'Offered'].includes(item.status),
        ).length,
        icon: 'bi-lightning',
        description: 'Still moving forward',
        tone: 'info',
      },
      {
        key: 'interviews',
        label: 'Interviews',
        value: list.filter((item) =>
          ['Phone Screen', 'Interviewing', 'Offered'].includes(item.status),
        ).length,
        icon: 'bi-people',
        description: 'At interview stage or beyond',
        tone: 'warning',
      },
      {
        key: 'offers',
        label: 'Offers',
        value: list.filter((item) => item.status === 'Offered').length,
        icon: 'bi-trophy',
        description: 'Offers received',
        tone: 'success',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }
}
