import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import { apiErrorMessage } from '../utils/api-error';
import { environment } from '../../../environments/environment';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface SettingsState {
  theme: ThemePreference;
  emailNotifications: boolean;
  reminderNotifications: boolean;
  weeklyDigest: boolean;
  showProfileToConnections: boolean;
  compactTables: boolean;
}

interface SettingsRequest {
  theme?: ThemePreference;
  emailNotifications?: boolean;
  reminderNotifications?: boolean;
  weeklyDigest?: boolean;
  showProfileToConnections?: boolean;
  compactTables?: boolean;
}

const DEFAULT_SETTINGS: SettingsState = {
  theme: 'system',
  emailNotifications: true,
  reminderNotifications: true,
  weeklyDigest: false,
  showProfileToConnections: true,
  compactTables: false,
};

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly document = inject(DOCUMENT);
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/v1/settings`;

  readonly theme = signal<ThemePreference>(DEFAULT_SETTINGS.theme);
  readonly emailNotifications = signal(DEFAULT_SETTINGS.emailNotifications);
  readonly reminderNotifications = signal(DEFAULT_SETTINGS.reminderNotifications);
  readonly weeklyDigest = signal(DEFAULT_SETTINGS.weeklyDigest);
  readonly showProfileToConnections = signal(DEFAULT_SETTINGS.showProfileToConnections);
  readonly compactTables = signal(DEFAULT_SETTINGS.compactTables);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal('');

  constructor() {
    effect(() => {
      this.applyTheme(this.theme());
      this.applyCompactTables(this.compactTables());
    });

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', () => this.applyTheme(this.theme()));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.http
      .get<SettingsState>(this.url)
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to load settings.'));
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((settings) => {
        if (settings) {
          this.applySettings(settings);
        }
      });
  }

  setTheme(theme: ThemePreference): void {
    this.patch({ theme }, () => this.theme.set(theme));
  }

  setEmailNotifications(value: boolean): void {
    this.patch({ emailNotifications: value }, () => this.emailNotifications.set(value));
  }

  setReminderNotifications(value: boolean): void {
    this.patch({ reminderNotifications: value }, () => this.reminderNotifications.set(value));
  }

  setWeeklyDigest(value: boolean): void {
    this.patch({ weeklyDigest: value }, () => this.weeklyDigest.set(value));
  }

  setShowProfileToConnections(value: boolean): void {
    this.patch({ showProfileToConnections: value }, () =>
      this.showProfileToConnections.set(value),
    );
  }

  setCompactTables(value: boolean): void {
    this.patch({ compactTables: value }, () => this.compactTables.set(value));
  }

  reset(): void {
    this.saving.set(true);
    this.errorMessage.set('');

    this.http
      .post<SettingsState>(`${this.url}/reset`, {})
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to reset settings.'));
          return of(null);
        }),
        finalize(() => this.saving.set(false)),
      )
      .subscribe((settings) => {
        if (settings) {
          this.applySettings(settings);
        }
      });
  }

  private patch(request: SettingsRequest, optimistic: () => void): void {
    this.saving.set(true);
    this.errorMessage.set('');
    optimistic();

    this.http
      .patch<SettingsState>(this.url, request)
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to save settings.'));
          this.load();
          return of(null);
        }),
        finalize(() => this.saving.set(false)),
      )
      .subscribe((settings) => {
        if (settings) {
          this.applySettings(settings);
        }
      });
  }

  private applySettings(settings: SettingsState): void {
    const theme = (['light', 'dark', 'system'] as const).includes(settings.theme)
      ? settings.theme
      : DEFAULT_SETTINGS.theme;

    this.theme.set(theme);
    this.emailNotifications.set(Boolean(settings.emailNotifications));
    this.reminderNotifications.set(Boolean(settings.reminderNotifications));
    this.weeklyDigest.set(Boolean(settings.weeklyDigest));
    this.showProfileToConnections.set(Boolean(settings.showProfileToConnections));
    this.compactTables.set(Boolean(settings.compactTables));
  }

  private applyTheme(theme: ThemePreference): void {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = theme === 'dark' || (theme === 'system' && prefersDark);
    this.document.documentElement.classList.toggle('rl-theme-dark', dark);
  }

  private applyCompactTables(compact: boolean): void {
    this.document.documentElement.classList.toggle('rl-compact-tables', compact);
  }
}
