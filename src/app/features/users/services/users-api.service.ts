import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { UserAccount, UserAccountRequest } from '../../../core/models/user.model';

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/api/v1/users`;

  getAll(): Observable<UserAccount[]> {
    return this.http.get<UserAccount[]>(this.apiUrl);
  }

  create(request: UserAccountRequest): Observable<UserAccount> {
    return this.http.post<UserAccount>(this.apiUrl, request);
  }

  update(id: number, request: UserAccountRequest): Observable<UserAccount> {
    return this.http.put<UserAccount>(`${this.apiUrl}/${id}`, request);
  }

  getById(id: number): Observable<UserAccount> {
    return this.http.get<UserAccount>(`${this.apiUrl}/${id}`);
  }

  deactivate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
