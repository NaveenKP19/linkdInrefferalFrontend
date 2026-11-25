import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { BreadcrumbItem, PlaceholderRouteData } from '../../../core/models/navigation.model';
import { PageHeaderComponent } from '../page-header/page-header.component';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [NgClass, RouterLink, PageHeaderComponent],
  templateUrl: './placeholder-page.component.html',
  styleUrl: './placeholder-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderPageComponent {
  private readonly routeData = inject(ActivatedRoute).snapshot.data as Partial<PlaceholderRouteData>;

  readonly title = this.routeData.title ?? 'Coming soon';
  readonly description =
    this.routeData.description ?? 'This workspace is being prepared for implementation.';
  readonly icon = this.routeData.icon ?? 'bi-grid-1x2';
  readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', route: '/dashboard' },
    { label: this.title },
  ];
}
