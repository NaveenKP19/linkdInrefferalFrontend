import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ActivityPoint } from '../../../../core/models/dashboard.model';
import { EmptyStateComponent } from '../../empty-state/empty-state.component';

type SeriesKey = 'requests' | 'responses' | 'referrals';

interface ChartSeries {
  key: SeriesKey;
  label: string;
  color: string;
}

interface ChartTick {
  value: number;
  y: number;
}

@Component({
  selector: 'app-line-chart',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './line-chart.component.html',
  styleUrl: './line-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LineChartComponent {
  readonly points = input<ActivityPoint[]>([]);

  readonly width = 720;
  readonly height = 260;
  readonly padX = 44;
  readonly padTop = 18;
  readonly padBottom = 34;

  readonly series: ChartSeries[] = [
    { key: 'requests', label: 'Requests sent', color: '#4f46e5' },
    { key: 'responses', label: 'Responses received', color: '#0ea5e9' },
    { key: 'referrals', label: 'Successful referrals', color: '#16a34a' },
  ];

  readonly maxValue = computed(() =>
    Math.max(
      1,
      ...this.points().flatMap((point) => [
        point.requests,
        point.responses,
        point.referrals,
      ]),
    ),
  );

  readonly ticks = computed<ChartTick[]>(() =>
    [1, 0.75, 0.5, 0.25, 0].map((ratio) => ({
      value: Math.round(this.maxValue() * ratio),
      y: this.yFor(ratio * this.maxValue()),
    })),
  );

  readonly labelStep = computed(() =>
    Math.max(1, Math.ceil(this.points().length / 6)),
  );

  readonly baseline = this.height - this.padBottom;

  pathFor(key: SeriesKey): string {
    const points = this.points();
    if (points.length === 0) {
      return '';
    }

    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${this.xFor(index)} ${this.yFor(point[key])}`)
      .join(' ');
  }

  areaFor(key: SeriesKey): string {
    const points = this.points();
    if (points.length === 0) {
      return '';
    }

    return `${this.pathFor(key)} L ${this.xFor(points.length - 1)} ${this.baseline} L ${this.xFor(0)} ${this.baseline} Z`;
  }

  xFor(index: number): number {
    const count = this.points().length;
    if (count <= 1) {
      return this.padX;
    }
    return this.padX + (index * (this.width - this.padX * 2)) / (count - 1);
  }

  yFor(value: number): number {
    const usable = this.height - this.padTop - this.padBottom;
    return this.padTop + (1 - value / this.maxValue()) * usable;
  }
}
