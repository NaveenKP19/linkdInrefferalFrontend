import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { TimeRange } from '../../../../core/models/dashboard.model';
import { DoughnutChartComponent } from '../../../../shared/components/charts/doughnut-chart/doughnut-chart.component';
import { LineChartComponent } from '../../../../shared/components/charts/line-chart/line-chart.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { AnalyticsApiService } from '../../../dashboard/services/analytics-api.service';

@Component({
  selector: 'app-analytics-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    StatCardComponent,
    DoughnutChartComponent,
    LineChartComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './analytics-page.component.html',
  styleUrl: './analytics-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsPageComponent {
  readonly data = inject(AnalyticsApiService);

  readonly ranges: { label: string; value: TimeRange }[] = [
    { label: '7 days', value: '7d' },
    { label: '30 days', value: '30d' },
    { label: '3 months', value: '3m' },
    { label: '6 months', value: '6m' },
    { label: 'Year to date', value: 'ytd' },
  ];

  readonly selectedRange = this.data.range;
  readonly stats = this.data.stats;
  readonly companyInsights = this.data.companyInsights;
  readonly funnel = this.data.funnel;

  onRangeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as TimeRange;
    this.data.setRange(value);
  }
}
