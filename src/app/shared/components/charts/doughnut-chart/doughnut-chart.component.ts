import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { StatusSlice } from '../../../../core/models/dashboard.model';
import { EmptyStateComponent } from '../../empty-state/empty-state.component';

interface DoughnutArc extends StatusSlice {
  dash: number;
  gap: number;
  offset: number;
  percent: number;
}

@Component({
  selector: 'app-doughnut-chart',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './doughnut-chart.component.html',
  styleUrl: './doughnut-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoughnutChartComponent {
  readonly segments = input<StatusSlice[]>([]);

  readonly radius = 70;
  readonly circumference = 2 * Math.PI * this.radius;
  readonly total = computed(() =>
    this.segments().reduce((sum, segment) => sum + segment.value, 0),
  );

  readonly arcs = computed<DoughnutArc[]>(() => {
    const total = this.total();
    if (total === 0) {
      return [];
    }

    let consumed = 0;
    return this.segments()
      .filter((segment) => segment.value > 0)
      .map((segment) => {
        const dash = (segment.value / total) * this.circumference;
        const arc: DoughnutArc = {
          ...segment,
          dash,
          gap: this.circumference - dash,
          offset: -consumed,
          percent: Math.round((segment.value / total) * 100),
        };
        consumed += dash;
        return arc;
      });
  });
}
