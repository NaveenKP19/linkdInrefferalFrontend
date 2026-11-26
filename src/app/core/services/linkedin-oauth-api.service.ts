import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  LinkedInStartResponse,
  LinkedInStatusResponse,
} from '../models/linkedin.model';
import { AuthResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class LinkedInOAuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/api/v1/auth/linkedin`;

  startPublicSignIn(): void {
    window.location.assign(this.apiUrl);
  }

  startLink(): Observable<LinkedInStartResponse> {
    return this.http.post<LinkedInStartResponse>(`${this.apiUrl}/link`, {});
  }

  exchange(code: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/exchange`, { code });
  }

  completeRegistration(code: string, email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/complete-registration`, {
      code,
      email,
    });
  }

  status(): Observable<LinkedInStatusResponse> {
    return this.http.get<LinkedInStatusResponse>(`${this.apiUrl}/status`);
  }

  disconnect(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/disconnect`);
  }
}
