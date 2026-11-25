import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ThemePreference, SettingsService } from '../../../../core/services/settings.service';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [NgClass, PageHeaderComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {
  readonly settings = inject(SettingsService);

  readonly themes: { value: ThemePreference; label: string; icon: string }[] = [
    { value: 'light', label: 'Light', icon: 'bi-sun' },
    { value: 'dark', label: 'Dark', icon: 'bi-moon-stars' },
    { value: 'system', label: 'System', icon: 'bi-circle-half' },
  ];

  readonly integrations = [
    {
      name: 'LinkedIn',
      description: 'Import connections and activity automatically.',
      icon: 'bi-linkedin',
      state: 'Not connected',
    },
    {
      name: 'Calendar',
      description: 'Sync follow-up reminders with your calendar.',
      icon: 'bi-calendar2-check',
      state: 'Not connected',
    },
    {
      name: 'Email',
      description: 'Send personalized outreach from ReferLink.',
      icon: 'bi-envelope',
      state: 'Not connected',
    },
  ];

  setTheme(event: Event): void {
    this.settings.setTheme((event.target as HTMLInputElement).value as ThemePreference);
  }
}
