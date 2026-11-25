import { HttpClient, HttpBackend } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, finalize } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthResponse, RefreshTokenRequest } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthRefreshClient {
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly apiUrl = `${environment.apiBaseUrl}/api/v1/auth`;
  private inFlight: Observable<AuthResponse> | null = null;

  refresh(request: RefreshTokenRequest): Observable<AuthResponse> {
    if (!this.inFlight) {
      this.inFlight = this.http
        .post<AuthResponse>(`${this.apiUrl}/refresh`, request)
        .pipe(finalize(() => (this.inFlight = null)));
    }

    return this.inFlight;
  }
}
