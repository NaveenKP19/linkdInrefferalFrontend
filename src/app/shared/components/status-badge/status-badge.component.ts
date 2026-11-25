import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgClass } from '@angular/common';

const STATUS_TONES: Record<string, string> = {
  draft: 'neutral',
  'ready for review': 'info',
  sent: 'info',
  pending: 'warning',
  accepted: 'success',
  rejected: 'danger',
  'no response': 'neutral',
  cancelled: 'neutral',
  strong: 'success',
  moderate: 'warning',
  weak: 'neutral',
  'due today': 'warning',
  overdue: 'danger',
  upcoming: 'info',
  completed: 'success',
  new: 'info',
  interested: 'primary',
  'contact identified': 'info',
  'referral requested': 'warning',
  applied: 'primary',
  closed: 'neutral',
  interviewing: 'info',
  offered: 'success',
  withdrawn: 'neutral',
  shortlisted: 'success',
  'in progress': 'info',
  archived: 'neutral',
  'phone screen': 'info',
  scheduled: 'info',
  active: 'success',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [NgClass],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly status = input('');

  readonly tone = computed(
    () => STATUS_TONES[this.status().trim().toLowerCase()] ?? 'neutral',
  );
}
