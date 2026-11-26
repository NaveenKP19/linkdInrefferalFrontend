import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import { LinkedInStatusResponse } from '../models/linkedin.model';
import { apiErrorMessage } from '../utils/api-error';
import { AuthService } from './auth.service';
import { LinkedInOAuthApiService } from './linkedin-oauth-api.service';
import { ProfilesApiService } from './profiles-api.service';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly auth = inject(AuthService);
  private readonly linkedIn = inject(LinkedInOAuthApiService);
  private readonly profiles = inject(ProfilesApiService);

  private readonly linkedInStatusState = signal<LinkedInStatusResponse | null>(null);
  private readonly linkedInLoaded = signal(false);
  private readonly linkedInLoadingState = signal(false);
  private readonly linkedInErrorState = signal('');
  private linkedInStatusVersion = 0;

  readonly currentUser = this.auth.currentUser;
  readonly linkedInStatus = this.linkedInStatusState.asReadonly();
  readonly linkedInLoading = this.linkedInLoadingState.asReadonly();
  readonly linkedInError = this.linkedInErrorState.asReadonly();

  readonly displayName = computed(() => {
    const user = this.currentUser();
    const accountName = user ? `${user.firstName} ${user.lastName}`.trim() || user.email : '';
    const linkedInName = this.linkedInStatus()?.name ?? this.linkedInStatus()?.email ?? '';
    return accountName || linkedInName || 'Guest User';
  });

  readonly email = computed(
    () => this.currentUser()?.email ?? this.linkedInStatus()?.email ?? '',
  );

  readonly avatarUrl = computed(
    () => this.profiles.avatarUrl() ?? this.linkedInStatus()?.pictureUrl ?? undefined,
  );

  ensureLoaded(): void {
    this.profiles.ensureLoaded();
    this.loadLinkedInStatus();
  }

  refresh(): void {
    this.profiles.load(true);
    this.loadLinkedInStatus(true);
  }

  refreshLinkedInStatus(): void {
    this.loadLinkedInStatus(true);
  }

  setLinkedInStatus(status: LinkedInStatusResponse | null): void {
    this.linkedInStatusState.set(status);
    this.linkedInLoaded.set(true);
    this.linkedInErrorState.set('');
  }

  clearLinkedInStatus(): void {
    this.linkedInStatusVersion++;
    this.linkedInStatusState.set(null);
    this.linkedInLoaded.set(true);
    this.linkedInLoadingState.set(false);
    this.linkedInErrorState.set('');
  }

  setLinkedInError(message: string): void {
    this.linkedInErrorState.set(message);
  }

  clear(): void {
    this.linkedInStatusVersion++;
    this.linkedInStatusState.set(null);
    this.linkedInLoaded.set(false);
    this.linkedInLoadingState.set(false);
    this.linkedInErrorState.set('');
    this.profiles.reset();
  }

  private loadLinkedInStatus(force = false): void {
    if (this.linkedInLoadingState() || (!force && this.linkedInLoaded())) {
      return;
    }

    const version = ++this.linkedInStatusVersion;
    this.linkedInLoadingState.set(true);
    this.linkedInErrorState.set('');

    this.linkedIn
      .status()
      .pipe(
        catchError((error: unknown) => {
          if (version === this.linkedInStatusVersion) {
            this.linkedInErrorState.set(
              apiErrorMessage(error, 'Unable to load your LinkedIn connection.'),
            );
          }
          return of(null);
        }),
        finalize(() => {
          if (version === this.linkedInStatusVersion) {
            this.linkedInLoadingState.set(false);
          }
        }),
      )
      .subscribe((status) => {
        if (version !== this.linkedInStatusVersion) {
          return;
        }
        this.linkedInStatusState.set(status);
        this.linkedInLoaded.set(true);
      });
  }
}
