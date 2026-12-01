import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';

import { NavigationItem } from '../../../core/models/navigation.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgClass, RouterLink, RouterLinkActive, MatTooltipModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly collapsed = input(false);
  readonly mobile = input(false);

  readonly navigate = output<void>();
  readonly logout = output<void>();

  readonly mainItems: NavigationItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'bi-grid-1x2' },
    { label: 'My Profile', route: '/profile', icon: 'bi-person-badge' },
    {
      label: 'LinkedIn Connections',
      route: '/connections',
      icon: 'bi-people',
    },
    {
      label: 'LinkedIn Outreach',
      route: '/outreach',
      icon: 'bi-chat-dots',
    },
    {
      label: 'Referral Opportunities',
      route: '/opportunities',
      icon: 'bi-briefcase',
    },
    { label: 'Referral Requests', route: '/referrals', icon: 'bi-send' },
    {
      label: 'Job Applications',
      route: '/applications',
      icon: 'bi-file-earmark-text',
    },
    { label: 'Outreach Campaigns', route: '/campaigns', icon: 'bi-megaphone' },
    { label: 'Message Templates', route: '/templates', icon: 'bi-chat-left-text' },
    { label: 'Follow-ups', route: '/follow-ups', icon: 'bi-clock-history' },
    { label: 'Analytics', route: '/analytics', icon: 'bi-graph-up' },
  ];

  readonly accountItems: NavigationItem[] = [
    { label: 'Notifications', route: '/notifications', icon: 'bi-bell' },
    { label: 'Settings', route: '/settings', icon: 'bi-gear' },
    { label: 'Help & Support', route: '/help', icon: 'bi-question-circle' },
  ];

  onNavigate(): void {
    this.navigate.emit();
  }
}
