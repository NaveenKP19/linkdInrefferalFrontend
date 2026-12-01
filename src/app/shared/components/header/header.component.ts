import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter, map, startWith } from 'rxjs';

import { AppNotification } from '../../../core/models/notification.model';
import { NotificationsService } from '../../../core/services/notifications.service';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [DatePipe, RouterLink, MatMenuModule, MatTooltipModule, UserAvatarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit {
  readonly toggleSidebar = output<void>();
  readonly openMobileMenu = output<void>();
  readonly logout = output<void>();

  private readonly router = inject(Router);
  private readonly currentUser = inject(CurrentUserService);
  readonly notifications = inject(NotificationsService);

  readonly searchTerm = signal('');

  private readonly pageTitleSource = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.resolvePageTitle()),
      startWith(this.resolvePageTitle()),
    ),
    { initialValue: 'Dashboard' },
  );

  readonly pageTitle = computed(() => this.pageTitleSource() || 'Dashboard');

  readonly displayName = this.currentUser.displayName;
  readonly avatarUrl = this.currentUser.avatarUrl;

  ngOnInit(): void {
    this.notifications.load();
  }

  onNotificationsOpen(): void {
    this.notifications.load();
  }

  openNotification(notification: AppNotification): void {
    if (!notification.read) {
      this.notifications.markRead(notification.id);
    }
    this.router.navigateByUrl(notification.actionUrl || '/notifications');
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

  onSearchInput(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  onSearch(event: Event): void {
    event.preventDefault();
    const query = this.searchTerm().trim();
    this.router.navigate(['/dashboard'], {
      queryParams: query ? { q: query } : {},
    });
  }

  private resolvePageTitle(): string {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return (route.data['title'] as string | undefined) ?? 'Dashboard';
  }
}
