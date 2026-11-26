import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';

import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LinkedInOAuthApiService } from '../../../../core/services/linkedin-oauth-api.service';
import { ThemePreference, SettingsService } from '../../../../core/services/settings.service';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [NgClass, PageHeaderComponent, UserAvatarComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent implements OnInit {
  readonly settings = inject(SettingsService);
  readonly currentUser = inject(CurrentUserService);
  private readonly linkedIn = inject(LinkedInOAuthApiService);

  readonly themes: { value: ThemePreference; label: string; icon: string }[] = [
    { value: 'light', label: 'Light', icon: 'bi-sun' },
    { value: 'dark', label: 'Dark', icon: 'bi-moon-stars' },
    { value: 'system', label: 'System', icon: 'bi-circle-half' },
  ];

  readonly integrations = [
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

  readonly linkedInConnecting = signal(false);
  readonly linkedInDisconnecting = signal(false);

  ngOnInit(): void {
    this.currentUser.ensureLoaded();
  }

  setTheme(event: Event): void {
    this.settings.setTheme((event.target as HTMLInputElement).value as ThemePreference);
  }

  loadLinkedInStatus(): void {
    this.currentUser.refreshLinkedInStatus();
  }

  connectLinkedIn(): void {
    this.linkedInConnecting.set(true);
    this.currentUser.setLinkedInError('');

    this.linkedIn.startLink().subscribe({
      next: (response) => window.location.assign(response.authorizationUrl),
      error: (error: unknown) => {
        this.linkedInConnecting.set(false);
        this.currentUser.setLinkedInError(
          apiErrorMessage(error, 'Unable to start LinkedIn sign-in.'),
        );
      },
    });
  }

  disconnectLinkedIn(): void {
    this.linkedInDisconnecting.set(true);
    this.currentUser.setLinkedInError('');

    this.linkedIn.disconnect().subscribe({
      next: () => {
        this.currentUser.clearLinkedInStatus();
        this.linkedInDisconnecting.set(false);
      },
      error: (error: unknown) => {
        this.linkedInDisconnecting.set(false);
        this.currentUser.setLinkedInError(
          apiErrorMessage(error, 'Unable to disconnect LinkedIn.'),
        );
      },
    });
  }

  linkedInDisplayName(): string {
    return this.currentUser.displayName();
  }

  formatConnectedAt(value: string | null): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }
}
