import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/auth.model';
import { linkedInCallbackGuard } from './linkedin-callback.guard';

const linkedInUrl = `${environment.apiBaseUrl}/api/v1/auth/linkedin`;
const meUrl = `${environment.apiBaseUrl}/api/v1/auth/me`;

const authResponse: AuthResponse = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  user: {
    id: 1,
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@example.com',
  },
};

describe('linkedInCallbackGuard', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('loads LinkedIn data before redirecting to the dashboard', async () => {
    const result = TestBed.runInInjectionContext(() =>
      linkedInCallbackGuard(
        { queryParamMap: convertToParamMap({ code: 'one-time-code' }) } as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

    const redirectPromise = firstValueFrom(result as Observable<boolean | UrlTree>);

    const exchange = httpMock.expectOne(`${linkedInUrl}/exchange`);
    expect(exchange.request.method).toBe('POST');
    expect(exchange.request.body).toEqual({ code: 'one-time-code' });
    exchange.flush(authResponse);

    const me = httpMock.expectOne(meUrl);
    me.flush({
      id: 1,
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
      phoneNumber: '',
      location: '',
      linkedinProfileUrl: '',
      active: true,
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    });

    const status = httpMock.expectOne(`${linkedInUrl}/status`);
    status.flush({
      connected: true,
      name: 'Jane Doe',
      email: 'jane@example.com',
      pictureUrl: null,
      connectedAt: '2026-01-01',
    });

    const redirect = await redirectPromise;
    expect(redirect).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(redirect as UrlTree)).toBe('/dashboard');
    expect(localStorage.getItem('referlink.auth.session')).toBeNull();
    expect(sessionStorage.getItem('referlink.auth.session')).toContain('access-token');
  });

  it('lets the callback component handle errors and email registration', () => {
    const errorResult = TestBed.runInInjectionContext(() =>
      linkedInCallbackGuard(
        { queryParamMap: convertToParamMap({ error: 'access_denied' }) } as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(errorResult).toBe(true);

    const emailResult = TestBed.runInInjectionContext(() =>
      linkedInCallbackGuard(
        {
          queryParamMap: convertToParamMap({ code: 'code', email_required: 'true' }),
        } as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(emailResult).toBe(true);
  });

  it('redirects to an error state when the exchange fails', async () => {
    const result = TestBed.runInInjectionContext(() =>
      linkedInCallbackGuard(
        { queryParamMap: convertToParamMap({ code: 'bad-code' }) } as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

    const redirectPromise = firstValueFrom(result as Observable<boolean | UrlTree>);
    httpMock
      .expectOne(`${linkedInUrl}/exchange`)
      .flush('bad request', { status: 400, statusText: 'Bad Request' });

    const redirect = await redirectPromise;
    expect(router.serializeUrl(redirect as UrlTree)).toBe('/linkedin/callback?error=linkedin_error');
  });
});
