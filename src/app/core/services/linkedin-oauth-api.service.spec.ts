import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { LinkedInOAuthApiService } from './linkedin-oauth-api.service';

const apiUrl = `${environment.apiBaseUrl}/api/v1/auth/linkedin`;

describe('LinkedInOAuthApiService', () => {
  let httpMock: HttpTestingController;
  let service: LinkedInOAuthApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(LinkedInOAuthApiService);
  });

  afterEach(() => httpMock.verify());

  it('exchanges a one-time code for a session', () => {
    let received = false;

    service.exchange('code').subscribe(() => (received = true));

    const request = httpMock.expectOne(`${apiUrl}/exchange`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ code: 'code' });
    request.flush({
      accessToken: 'access',
      refreshToken: 'refresh',
      tokenType: 'Bearer',
      expiresIn: 900,
      user: { id: 1, firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' },
    });

    expect(received).toBe(true);
  });

  it('completes registration with the chosen email', () => {
    service.completeRegistration('code', 'jane@example.com').subscribe();

    const request = httpMock.expectOne(`${apiUrl}/complete-registration`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      code: 'code',
      email: 'jane@example.com',
    });
    request.flush({});
  });

  it('loads and removes LinkedIn connection status', () => {
    service.status().subscribe();
    const statusRequest = httpMock.expectOne(`${apiUrl}/status`);
    expect(statusRequest.request.method).toBe('GET');
    statusRequest.flush({ connected: false, name: null, email: null, pictureUrl: null, connectedAt: null });

    service.disconnect().subscribe();
    const disconnectRequest = httpMock.expectOne(`${apiUrl}/disconnect`);
    expect(disconnectRequest.request.method).toBe('DELETE');
    disconnectRequest.flush(null);
  });

  it('starts an authenticated link flow', () => {
    service.startLink().subscribe();

    const request = httpMock.expectOne(`${apiUrl}/link`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({ authorizationUrl: 'https://www.linkedin.com/oauth/v2/authorization' });
  });
});
