import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';

import { DashboardStat } from '../../../core/models/dashboard.model';
import {
  Connection,
  ConnectionImportResponse,
  ConnectionRequest,
} from '../../../core/models/connection.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';

@Injectable({ providedIn: 'root' })
export class ConnectionsApiService extends ApiResourceService<Connection, ConnectionRequest> {
  protected readonly path = 'connections';

  readonly connections = this.items;

  readonly stats = computed<DashboardStat[]>(() => {
    const list = this.connections();
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    return [
      {
        key: 'total',
        label: 'Total Connections',
        value: list.length,
        icon: 'bi-people',
        description: 'Contacts in your network',
        tone: 'primary',
      },
      {
        key: 'companies',
        label: 'Companies Represented',
        value: new Set(list.map((item) => item.company)).size,
        icon: 'bi-buildings',
        description: 'Distinct organizations',
        tone: 'info',
      },
      {
        key: 'referrers',
        label: 'Potential Referrers',
        value: list.filter((item) =>
          ['Employee', 'Recruiter', 'Hiring Manager'].includes(item.category),
        ).length,
        icon: 'bi-person-check',
        description: 'Likely to help with referrals',
        tone: 'success',
      },
      {
        key: 'recent',
        label: 'Recently Added',
        value: list.filter(
          (item) => new Date(item.createdAt).getTime() >= thirtyDaysAgo,
        ).length,
        icon: 'bi-clock-history',
        description: 'Added in the last 30 days',
        tone: 'warning',
      },
    ];
  });

  constructor() {
    super();
    this.load();
  }

  exportCsv(): Observable<Blob> {
    return this.http.get(`${this.url}/export`, { responseType: 'blob' });
  }

  importCsv(file: File): Observable<ConnectionImportResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<ConnectionImportResponse>(`${this.url}/import`, formData);
  }
}
