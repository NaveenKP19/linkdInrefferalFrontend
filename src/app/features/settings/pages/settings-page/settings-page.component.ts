import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../../../core/services/auth.service';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LinkedInOAuthApiService } from '../../../../core/services/linkedin-oauth-api.service';
import { ThemePreference, SettingsService } from '../../../../core/services/settings.service';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { passwordMatchValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [NgClass, PageHeaderComponent, ReactiveFormsModule, UserAvatarComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent implements OnInit {
  readonly settings = inject(SettingsService);
  readonly currentUser = inject(CurrentUserService);
  private readonly auth = inject(AuthService);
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
  readonly passwordSubmitted = signal(false);
  readonly passwordSaving = signal(false);
  readonly passwordMessage = signal('');
  readonly passwordError = signal('');

  readonly passwordForm = new FormGroup(
    {
      currentPassword: new FormControl('', { nonNullable: true }),
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8)],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [passwordMatchValidator('newPassword', 'confirmPassword')] },
  );

  get requiresCurrentPassword(): boolean {
    return this.currentUser.currentUser()?.passwordConfigured !== false;
  }

  get passwordMismatch(): boolean {
    return (
      (this.passwordSubmitted() || this.passwordForm.controls.confirmPassword.touched) &&
      this.passwordForm.hasError('passwordMismatch')
    );
  }

  ngOnInit(): void {
    this.currentUser.ensureLoaded();
    this.auth.loadCurrentUser().subscribe({ error: () => undefined });
  }

  hasPasswordError(field: 'newPassword' | 'confirmPassword', error: string): boolean {
    const control = this.passwordForm.controls[field];
    return (this.passwordSubmitted() || control.touched) && control.hasError(error);
  }

  onSetPassword(): void {
    this.passwordSubmitted.set(true);
    this.passwordMessage.set('');
    this.passwordError.set('');

    const { currentPassword, newPassword } = this.passwordForm.getRawValue();
    if (this.requiresCurrentPassword && !currentPassword) {
      this.passwordError.set('Current password is required.');
      this.passwordForm.controls.currentPassword.markAsTouched();
      return;
    }

    if (this.passwordForm.invalid) {
      return;
    }

    this.passwordSaving.set(true);
    this.auth.setPassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.passwordSaving.set(false);
        this.passwordSubmitted.set(false);
        this.passwordForm.reset();
        this.passwordMessage.set('Password updated successfully.');
        const user = this.currentUser.currentUser();
        if (user) {
          this.auth.updateUser({ ...user, passwordConfigured: true });
        }
      },
      error: (error: unknown) => {
        this.passwordSaving.set(false);
        this.passwordError.set(apiErrorMessage(error, 'Unable to update your password.'));
      },
    });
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
