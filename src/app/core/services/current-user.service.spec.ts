import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { CurrentUserService } from './current-user.service';
import { ProfilesApiService } from './profiles-api.service';

const profileUrl = `${environment.apiBaseUrl}/api/v1/profiles/me`;
const statusUrl = `${environment.apiBaseUrl}/api/v1/auth/linkedin/status`;

const status = {
  connected: true,
  name: 'LinkedIn User',
  email: 'linkedin@example.com',
  pictureUrl: 'https://images.example.com/avatar.jpg',
  connectedAt: '2026-01-01',
};

describe('CurrentUserService', () => {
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

  it('uses the LinkedIn picture until a ReferLink avatar is uploaded', () => {
    const service = TestBed.inject(CurrentUserService);
    const profiles = TestBed.inject(ProfilesApiService);

    service.ensureLoaded();

    httpMock.expectOne(profileUrl).flush({});
    httpMock.expectOne(`${profileUrl}/avatar`).flush(null);
    httpMock.expectOne(`${profileUrl}/resume`).flush(null);
    httpMock.expectOne(statusUrl).flush(status);

    expect(service.avatarUrl()).toBe(status.pictureUrl);
    expect(service.displayName()).toBe(status.name);

    profiles.avatarUrl.set('blob:uploaded-avatar');

    expect(service.avatarUrl()).toBe('blob:uploaded-avatar');
    expect(service.displayName()).toBe(status.name);
  });

  it('loads current-user data once when ensureLoaded is called repeatedly', () => {
    const service = TestBed.inject(CurrentUserService);

    service.ensureLoaded();
    service.ensureLoaded();

    const profileRequests = httpMock.match(profileUrl);
    const avatarRequests = httpMock.match(`${profileUrl}/avatar`);
    const resumeRequests = httpMock.match(`${profileUrl}/resume`);
    const statusRequests = httpMock.match(statusUrl);

    expect(profileRequests.length).toBe(1);
    expect(avatarRequests.length).toBe(1);
    expect(resumeRequests.length).toBe(1);
    expect(statusRequests.length).toBe(1);

    profileRequests[0].flush({});
    avatarRequests[0].flush(null);
    resumeRequests[0].flush(null);
    statusRequests[0].flush(status);
  });
});
