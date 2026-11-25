import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { BreadcrumbItem } from '../../../core/models/navigation.model';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [BreadcrumbComponent],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  readonly title = input('');
  readonly description = input('');
  readonly breadcrumbs = input<BreadcrumbItem[]>([]);
}
