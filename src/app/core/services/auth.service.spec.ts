import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/auth.model';
import { AuthService } from './auth.service';

const SESSION_KEY = 'referlink.auth.session';

const response: AuthResponse = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  user: {
    id: 7,
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
  },
};

describe('AuthService', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('stores the session after login', () => {
    const service = TestBed.inject(AuthService);
    let receivedUser: AuthResponse['user'] | null = null;

    service.login('ada@example.com', 'password123', true).subscribe((user) => {
      receivedUser = user;
    });

    const request = httpMock.expectOne(`${environment.apiBaseUrl}/api/v1/auth/login`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'ada@example.com',
      password: 'password123',
    });

    request.flush(response);

    expect(receivedUser).toEqual(response.user);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isRemembered()).toBe(true);
    expect(localStorage.getItem(SESSION_KEY)).toContain('access-token');
  });

  it('clears the session after logout', () => {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        ...response,
        rememberMe: true,
      }),
    );

    const service = TestBed.inject(AuthService);
    let completed = false;

    service.logout().subscribe({ complete: () => (completed = true) });

    const request = httpMock.expectOne(`${environment.apiBaseUrl}/api/v1/auth/logout`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ refreshToken: 'refresh-token' });

    request.flush({});

    expect(completed).toBe(true);
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });
});
