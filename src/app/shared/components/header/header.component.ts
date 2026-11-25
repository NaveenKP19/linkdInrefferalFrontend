import {
  ChangeDetectionStrategy,
  Component,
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

import { AuthService } from '../../../core/services/auth.service';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, MatMenuModule, MatTooltipModule, UserAvatarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly toggleSidebar = output<void>();
  readonly openMobileMenu = output<void>();
  readonly logout = output<void>();

  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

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

  readonly displayName = computed(() => {
    const user = this.auth.currentUser();
    if (!user) {
      return 'Guest User';
    }
    return `${user.firstName} ${user.lastName}`.trim() || user.email;
  });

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
