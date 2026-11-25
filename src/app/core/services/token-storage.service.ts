import { Injectable, computed, signal } from '@angular/core';

import { AuthResponse, AuthUser } from '../models/auth.model';

const SESSION_KEY = 'referlink.auth.session';

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  rememberMe: boolean;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly sessionState = signal<StoredSession | null>(this.restoreSession());

  readonly accessToken = computed(() => this.sessionState()?.accessToken ?? null);
  readonly refreshToken = computed(() => this.sessionState()?.refreshToken ?? null);
  readonly rememberMe = computed(() => this.sessionState()?.rememberMe ?? false);
  readonly user = computed(() => this.sessionState()?.user ?? null);

  saveSession(response: AuthResponse, rememberMe: boolean): void {
    const session: StoredSession = {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      tokenType: response.tokenType,
      expiresIn: response.expiresIn,
      rememberMe,
      user: response.user,
    };

    this.sessionState.set(session);
    this.persist(session);
  }

  updateTokens(response: AuthResponse): void {
    const current = this.sessionState();
    if (!current) {
      return;
    }

    const updated: StoredSession = {
      ...current,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      tokenType: response.tokenType,
      expiresIn: response.expiresIn,
      user: response.user ?? current.user,
    };

    this.sessionState.set(updated);
    this.persist(updated);
  }

  updateUser(user: AuthUser): void {
    const current = this.sessionState();
    if (!current) {
      return;
    }

    const updated: StoredSession = { ...current, user };
    this.sessionState.set(updated);
    this.persist(updated);
  }

  clearSession(): void {
    this.sessionState.set(null);

    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      return;
    }
  }

  private restoreSession(): StoredSession | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (!parsed.accessToken || !parsed.refreshToken || !parsed.user) {
        return null;
      }

      return {
        accessToken: parsed.accessToken,
        refreshToken: parsed.refreshToken,
        tokenType: parsed.tokenType ?? 'Bearer',
        expiresIn: parsed.expiresIn ?? 0,
        rememberMe: parsed.rememberMe ?? false,
        user: parsed.user,
      };
    } catch {
      return null;
    }
  }

  private persist(session: StoredSession): void {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);

      const storage = session.rememberMe ? localStorage : sessionStorage;
      storage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      return;
    }
  }
}
