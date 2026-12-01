import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';

import { AppNotification } from '../../../../core/models/notification.model';
import { NotificationsService } from '../../../../core/services/notifications.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [DatePipe, EmptyStateComponent, PageHeaderComponent],
  templateUrl: './notifications-page.component.html',
  styleUrl: './notifications-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsPageComponent implements OnInit {
  readonly data = inject(NotificationsService);
  readonly unreadOnly = signal(false);
  readonly visible = computed(() =>
    this.unreadOnly()
      ? this.data.notifications().filter((notification) => !notification.read)
      : this.data.notifications(),
  );

  private readonly router = inject(Router);

  ngOnInit(): void {
    this.data.load();
  }

  toggleUnreadOnly(event: Event): void {
    this.unreadOnly.set((event.target as HTMLInputElement).checked);
  }

  openNotification(notification: AppNotification): void {
    if (!notification.read) {
      this.data.markRead(notification.id);
    }
    this.router.navigateByUrl(notification.actionUrl || '/notifications');
  }

  markAllRead(): void {
    if (this.data.unreadCount() > 0) {
      this.data.markAllRead();
    }
  }

  notificationIcon(notification: AppNotification): string {
    if (notification.type === 'FOLLOW_UP_REMINDER') {
      return 'bi-alarm';
    }
    if (notification.type === 'APPLICATION_STATUS') {
      return 'bi-file-earmark-text';
    }
    return 'bi-send';
  }

  typeLabel(notification: AppNotification): string {
    if (notification.type === 'FOLLOW_UP_REMINDER') {
      return 'Follow-up';
    }
    if (notification.type === 'APPLICATION_STATUS') {
      return 'Application';
    }
    return 'Referral';
  }
}
