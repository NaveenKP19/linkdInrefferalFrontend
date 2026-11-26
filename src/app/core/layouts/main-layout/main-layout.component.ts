import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { CurrentUserService } from '../../services/current-user.service';
import { LayoutService } from '../../services/layout.service';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, SidebarComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent implements OnInit {
  readonly layout = inject(LayoutService);
  readonly auth = inject(AuthService);
  readonly currentUser = inject(CurrentUserService);

  private readonly router = inject(Router);

  ngOnInit(): void {
    this.currentUser.ensureLoaded();
  }

  logout(): void {
    this.auth.logout().subscribe({
      complete: () => {
        this.currentUser.clear();
        this.layout.closeMobileDrawer();
        this.router.navigateByUrl('/login');
      },
    });
  }
}
