import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { UserAccount, UserAccountRequest } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { UsersApiService } from '../../users/services/users-api.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly auth = inject(AuthService);
  private readonly usersApi = inject(UsersApiService);

  readonly users = signal<UserAccount[]>([]);
  readonly selectedId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal('');

  readonly selected = computed(
    () => this.users().find((user) => user.id === this.selectedId()) ?? null,
  );

  loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.loadCurrentUser().subscribe({
      next: (user) => {
        this.users.set([user]);
        this.selectedId.set(user.id);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load your profile from the backend.');
        this.loading.set(false);
      },
    });
  }

  update(id: number, request: UserAccountRequest): Observable<UserAccount> {
    this.saving.set(true);

    return this.usersApi.update(id, request).pipe(
      tap({
        next: (updated) => {
          this.users.update((users) =>
            users.map((user) => (user.id === updated.id ? updated : user)),
          );
          this.auth.updateUser(updated);
          this.saving.set(false);
        },
        error: () => this.saving.set(false),
      }),
    );
  }
}
