import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgClass } from '@angular/common';

type StatTone = 'primary' | 'success' | 'warning' | 'info' | 'danger' | 'neutral';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [NgClass],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCardComponent {
  readonly label = input('');
  readonly value = input<string | number>('');
  readonly icon = input('bi bi-grid-1x2');
  readonly description = input('');
  readonly tone = input<StatTone>('primary');
  readonly changePercent = input<number | undefined>(undefined);

  readonly changeLabel = computed(() => {
    const value = this.changePercent();
    if (value === undefined) {
      return '';
    }
    return `${value > 0 ? '+' : ''}${value}%`;
  });
}
