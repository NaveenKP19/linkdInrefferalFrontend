import { Injectable, computed, inject } from '@angular/core';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';

import { AuthResponse, AuthUser, RegisterRequest } from '../models/auth.model';
import { UserAccount } from '../models/user.model';
import { AuthApiService } from './auth-api.service';
import { AuthRefreshClient } from './auth-refresh-client.service';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApiService);
  private readonly refreshClient = inject(AuthRefreshClient);
  private readonly storage = inject(TokenStorageService);

  readonly accessToken = this.storage.accessToken;
  readonly refreshToken = this.storage.refreshToken;
  readonly isRemembered = this.storage.rememberMe;
  readonly currentUser = this.storage.user;
  readonly isAuthenticated = computed(
    () => !!this.storage.accessToken() && !!this.storage.user(),
  );

  login(email: string, password: string, rememberMe: boolean): Observable<AuthUser> {
    return this.api.login({ email, password }).pipe(
      tap((response) => this.storage.saveSession(response, rememberMe)),
      map((response) => response.user),
    );
  }

  register(request: RegisterRequest): Observable<AuthUser> {
    return this.api.register(request).pipe(
      tap((response) => this.storage.saveSession(response, false)),
      map((response) => response.user),
    );
  }

  saveSession(response: AuthResponse, rememberMe = false): void {
    this.storage.saveSession(response, rememberMe);
  }

  forgotPassword(email: string): Observable<void> {
    return this.api.forgotPassword({ email });
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.api.resetPassword({ token, newPassword });
  }

  setPassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.api.setPassword({ currentPassword, newPassword });
  }

  refreshSession(): Observable<AuthUser> {
    const refreshToken = this.storage.refreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token is available.'));
    }

    return this.refreshClient.refresh({ refreshToken }).pipe(
      tap((response) => this.storage.updateTokens(response)),
      map((response) => response.user),
      catchError((error: unknown) => {
        this.storage.clearSession();
        return throwError(() => error);
      }),
    );
  }

  logout(): Observable<void> {
    const refreshToken = this.storage.refreshToken();
    if (!refreshToken) {
      this.storage.clearSession();
      return of(void 0);
    }

    return this.api.logout({ refreshToken }).pipe(
      catchError(() => of(void 0)),
      tap(() => this.storage.clearSession()),
      map(() => void 0),
    );
  }

  loadCurrentUser(): Observable<UserAccount> {
    return this.api.me().pipe(tap((user) => this.storage.updateUser(user)));
  }

  updateUser(user: AuthUser): void {
    this.storage.updateUser(user);
  }

  clearSession(): void {
    this.storage.clearSession();
  }
}
