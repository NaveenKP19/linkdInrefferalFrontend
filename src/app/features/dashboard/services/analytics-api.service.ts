import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import {
  ActivityPoint,
  CompanyInsight,
  DashboardStat,
  FunnelStep,
  RecentReferral,
  StatusSlice,
  TimeRange,
  UpcomingFollowUp,
} from '../../../core/models/dashboard.model';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { environment } from '../../../../environments/environment';

interface BackendFollowUp {
  id: number;
  contactName: string;
  company: string;
  dueDate: string;
  status: string;
  message: string;
}

interface AnalyticsDashboardResponse {
  stats: DashboardStat[];
  activity: ActivityPoint[];
  statusDistribution: StatusSlice[];
  companyInsights: CompanyInsight[];
  funnel: FunnelStep[];
  recentReferrals: RecentReferral[];
  upcomingFollowUps: BackendFollowUp[];
}

@Injectable({ providedIn: 'root' })
export class AnalyticsApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/v1/analytics`;

  readonly stats = signal<DashboardStat[]>([]);
  readonly outreachStats = signal<DashboardStat[]>([]);
  readonly activity = signal<ActivityPoint[]>([]);
  readonly distribution = signal<StatusSlice[]>([]);
  readonly recentRequests = signal<RecentReferral[]>([]);
  readonly followUps = signal<UpcomingFollowUp[]>([]);
  readonly companyInsights = signal<CompanyInsight[]>([]);
  readonly funnel = signal<FunnelStep[]>([]);

  readonly range = signal<TimeRange>('30d');
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly filteredActivity = computed(() => this.activity());

  constructor() {
    this.load();
  }

  setRange(range: TimeRange): void {
    this.range.set(range);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.http
      .get<AnalyticsDashboardResponse>(`${this.url}/dashboard`, {
        params: { range: this.range() },
      })
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to load analytics.'));
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        if (!response) {
          return;
        }

        this.stats.set(response.stats ?? []);
        this.activity.set(response.activity ?? []);
        this.distribution.set(response.statusDistribution ?? []);
        this.companyInsights.set(response.companyInsights ?? []);
        this.funnel.set(response.funnel ?? []);
        this.recentRequests.set(response.recentReferrals ?? []);
        this.followUps.set(
          (response.upcomingFollowUps ?? []).map((item) => ({
            id: item.id,
            contactName: item.contactName,
            company: item.company,
            followUpDate: item.dueDate,
            message: item.message ?? '',
            status: item.status ?? '',
          })),
        );
      });

    this.loadOutreachStats();
  }

  private loadOutreachStats(): void {
    this.http
      .get<DashboardStat[]>(`${this.url}/outreach-summary`, {
        params: { range: this.range() },
      })
      .pipe(catchError(() => of([])))
      .subscribe((stats) => this.outreachStats.set(stats ?? []));
  }
}
