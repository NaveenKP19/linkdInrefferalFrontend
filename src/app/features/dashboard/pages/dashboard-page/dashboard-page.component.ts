import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TimeRange } from '../../../../core/models/dashboard.model';
import { DoughnutChartComponent } from '../../../../shared/components/charts/doughnut-chart/doughnut-chart.component';
import { LineChartComponent } from '../../../../shared/components/charts/line-chart/line-chart.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { AnalyticsApiService } from '../../services/analytics-api.service';

interface RangeOption {
  value: TimeRange;
  label: string;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    NgClass,
    RouterLink,
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent,
    LineChartComponent,
    DoughnutChartComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPageComponent {
  readonly data = inject(AnalyticsApiService);

  readonly ranges: RangeOption[] = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '3m', label: 'Last 3 months' },
    { value: '6m', label: 'Last 6 months' },
    { value: 'ytd', label: 'This year' },
  ];

  readonly quickActions = [
    { label: 'Add Connection', route: '/connections', icon: 'bi-person-plus' },
    {
      label: 'Create Referral Request',
      route: '/referrals',
      icon: 'bi-send-plus',
    },
    {
      label: 'Add Job Application',
      route: '/applications',
      icon: 'bi-file-earmark-plus',
    },
    {
      label: 'Create Outreach Campaign',
      route: '/campaigns',
      icon: 'bi-megaphone',
    },
  ];

  onRangeChange(event: Event): void {
    this.data.setRange((event.target as HTMLSelectElement).value as TimeRange);
  }
}
