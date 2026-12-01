import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { AppNotification } from '../models/notification.model';
import { NotificationsService } from './notifications.service';

const apiUrl = `${environment.apiBaseUrl}/api/v1/notifications`;

const notification: AppNotification = {
  id: 12,
  type: 'FOLLOW_UP_REMINDER',
  title: 'Follow-up due today: Acme',
  message: 'Your follow-up with Taylor at Acme is due today.',
  actionUrl: '/follow-ups',
  read: false,
  createdAt: '2026-12-01T08:00:00',
};

describe('NotificationsService', () => {
  let httpMock: HttpTestingController;
  let service: NotificationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(NotificationsService);
  });

  afterEach(() => httpMock.verify());

  it('loads notifications and derives unread count', () => {
    service.load();

    const request = httpMock.expectOne(apiUrl);
    expect(request.request.method).toBe('GET');
    request.flush([notification]);

    expect(service.notifications()).toEqual([notification]);
    expect(service.unreadCount()).toBe(1);
    expect(service.latest()).toEqual([notification]);
  });

  it('marks a notification as read', () => {
    service.notifications.set([notification]);
    service.markRead(notification.id);

    const request = httpMock.expectOne(`${apiUrl}/${notification.id}/read`);
    expect(request.request.method).toBe('PATCH');
    request.flush({ ...notification, read: true, readAt: '2026-12-01T09:00:00' });

    expect(service.notifications()[0].read).toBe(true);
    expect(service.unreadCount()).toBe(0);
  });

  it('marks all notifications as read', () => {
    service.notifications.set([notification]);
    service.markAllRead();

    const request = httpMock.expectOne(`${apiUrl}/read-all`);
    expect(request.request.method).toBe('PATCH');
    request.flush(null);

    expect(service.notifications()[0].read).toBe(true);
    expect(service.unreadCount()).toBe(0);
  });
});
