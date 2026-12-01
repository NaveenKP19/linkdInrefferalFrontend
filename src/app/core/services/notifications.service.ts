import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, finalize, Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AppNotification } from '../models/notification.model';
import { apiErrorMessage } from '../utils/api-error';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/v1/notifications`;

  readonly notifications = signal<AppNotification[]>([]);
  readonly latest = computed(() => this.notifications().slice(0, 5));
  readonly unreadCount = computed(
    () => this.notifications().filter((notification) => !notification.read).length,
  );
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  load(unreadOnly = false): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.http
      .get<AppNotification[]>(unreadOnly ? `${this.url}?unreadOnly=true` : this.url)
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to load notifications.'));
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((notifications) => {
        if (notifications) {
          this.notifications.set(notifications);
        }
      });
  }

  markRead(id: number): void {
    this.run(this.http.patch<AppNotification>(`${this.url}/${id}/read`, {}), (updated) => {
      this.notifications.update((notifications) =>
        notifications.map((notification) =>
          notification.id === updated.id ? updated : notification,
        ),
      );
    });
  }

  markAllRead(): void {
    this.run(this.http.patch<void>(`${this.url}/read-all`, {}), () => {
      const readAt = new Date().toISOString();
      this.notifications.update((notifications) =>
        notifications.map((notification) =>
          notification.read ? notification : { ...notification, read: true, readAt },
        ),
      );
    });
  }

  private run<R>(observable: Observable<R>, onSuccess: (value: R) => void): void {
    this.loading.set(true);
    this.errorMessage.set('');

    observable
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to update notifications.'));
          return EMPTY;
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe(onSuccess);
  }
}
