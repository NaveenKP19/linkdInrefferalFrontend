import { Injectable, inject, signal } from '@angular/core';

import { DashboardStat } from '../../../core/models/dashboard.model';
import { OutreachMessage, OutreachRequest } from '../../../core/models/outreach.model';
import { ApiResourceService } from '../../../core/services/api-resource.service';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OutreachApiService extends ApiResourceService<OutreachMessage, OutreachRequest> {
  protected readonly path = 'outreach';

  readonly messages = this.items;
  readonly summary = signal<DashboardStat[]>([]);

  constructor() {
    super();
    this.load();
    this.loadSummary();
  }

  loadSummary(range = '30'): void {
    this.run(
      this.http.get<DashboardStat[]>(
        `${environment.apiBaseUrl}/api/v1/analytics/outreach-summary`,
        { params: { range } },
      ),
      (summary) => this.summary.set(summary ?? []),
    );
  }

  markInviteSent(id: number): void {
    this.patch(this.http.patch<OutreachMessage>(`${this.url}/${id}/invite-sent`, {}));
  }

  markAccepted(id: number): void {
    this.patch(this.http.patch<OutreachMessage>(`${this.url}/${id}/accepted`, {}));
  }

  markDeclined(id: number): void {
    this.patch(this.http.patch<OutreachMessage>(`${this.url}/${id}/declined`, {}));
  }

  markContacted(id: number): void {
    this.patch(this.http.patch<OutreachMessage>(`${this.url}/${id}/contacted`, {}));
  }
}
