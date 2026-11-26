import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { AuthResponse } from '../models/auth.model';
import { TokenStorageService } from '../services/token-storage.service';

const usersUrl = `${environment.apiBaseUrl}/api/v1/users`;
const refreshUrl = `${environment.apiBaseUrl}/api/v1/auth/refresh`;
const linkedInStatusUrl = `${environment.apiBaseUrl}/api/v1/auth/linkedin/status`;

const response: AuthResponse = {
  accessToken: 'old-access',
  refreshToken: 'old-refresh',
  tokenType: 'Bearer',
  expiresIn: 900,
  user: {
    id: 7,
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
  },
};

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let storage: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    storage = TestBed.inject(TokenStorageService);
    storage.saveSession(response, false);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('adds the bearer token to protected requests', () => {
    http.get(usersUrl).subscribe();

    const request = httpMock.expectOne(usersUrl);
    expect(request.request.headers.get('Authorization')).toBe('Bearer old-access');

    request.flush([]);
  });

  it('adds the bearer token to LinkedIn status requests', () => {
    http.get(linkedInStatusUrl).subscribe();

    const request = httpMock.expectOne(linkedInStatusUrl);
    expect(request.request.headers.get('Authorization')).toBe('Bearer old-access');

    request.flush({ connected: false });
  });

  it('refreshes the token and retries on 401', () => {
    http.get(usersUrl).subscribe();

    const initial = httpMock.expectOne(usersUrl);
    expect(initial.request.headers.get('Authorization')).toBe('Bearer old-access');
    initial.flush('unauthorized', { status: 401, statusText: 'Unauthorized' });

    const refresh = httpMock.expectOne(refreshUrl);
    expect(refresh.request.method).toBe('POST');
    expect(refresh.request.body).toEqual({ refreshToken: 'old-refresh' });
    refresh.flush({
      ...response,
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    });

    const retry = httpMock.expectOne(usersUrl);
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new-access');
    retry.flush([]);

    expect(storage.accessToken()).toBe('new-access');
    expect(storage.refreshToken()).toBe('new-refresh');
  });
});
