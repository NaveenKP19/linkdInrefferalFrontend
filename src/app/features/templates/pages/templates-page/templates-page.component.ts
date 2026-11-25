import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, effect, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';

import {
  MessageTemplate,
  MessageTemplateRequest,
} from '../../../../core/models/message-template.model';
import { FilterDefinition, FilterSelection } from '../../../../core/models/search-filter.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { TEMPLATE_CATEGORIES } from '../../mocks/message-templates.mock';
import {
  TemplateFormDialogComponent,
  TemplateFormDialogData,
} from '../../dialogs/template-form-dialog/template-form-dialog.component';
import {
  TemplateViewDialogComponent,
  TemplateViewDialogData,
} from '../../dialogs/template-view-dialog/template-view-dialog.component';
import { TemplatesApiService } from '../../services/templates-api.service';
import { renderTemplate } from '../../utils/template-preview';

@Component({
  selector: 'app-templates-page',
  standalone: true,
  imports: [
    DatePipe,
    MatMenuModule,
    PageHeaderComponent,
    StatCardComponent,
    SearchFilterComponent,
    EmptyStateComponent,
  ],
  templateUrl: './templates-page.component.html',
  styleUrl: './templates-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplatesPageComponent {
  readonly data = inject(TemplatesApiService);

  readonly filters: FilterDefinition[] = [
    {
      key: 'category',
      label: 'Category',
      options: TEMPLATE_CATEGORIES.map((category) => ({ label: category, value: category })),
    },
    {
      key: 'favorite',
      label: 'Favorites',
      options: [
        { label: 'Favorites only', value: 'yes' },
        { label: 'Not favorite', value: 'no' },
      ],
    },
  ];

  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});
  readonly copiedId = signal<number | null>(null);

  readonly filteredTemplates = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selected = this.selectedFilters();

    return this.data.templates().filter((template) => {
      const matchesTerm =
        !term ||
        [template.title, template.category, template.subject, template.body, template.tags.join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesCategory =
        !selected['category'] || template.category === selected['category'];
      const matchesFavorite =
        !selected['favorite'] ||
        (selected['favorite'] === 'yes') === template.isFavorite;

      return matchesTerm && matchesCategory && matchesFavorite;
    });
  });

  readonly hasActiveFilters = computed(
    () => this.search().length > 0 || Object.values(this.selectedFilters()).some(Boolean),
  );

  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    effect(() => {
      this.filteredTemplates();
      this.cdr.markForCheck();
    });
  }

  onSearchChange(value: string): void {
    this.search.set(value);
  }

  onFilterChange(selection: FilterSelection): void {
    this.selectedFilters.update((current) => ({ ...current, [selection.key]: selection.value }));
  }

  clearFilters(): void {
    this.search.set('');
    this.selectedFilters.set({});
  }

  preview(template: MessageTemplate, field: 'subject' | 'body'): string {
    return renderTemplate(template[field]);
  }

  async copy(template: MessageTemplate): Promise<void> {
    const text = `${renderTemplate(template.subject)}\n\n${renderTemplate(template.body)}`;

    try {
      await navigator.clipboard.writeText(text);
      this.copiedId.set(template.id);
      this.cdr.markForCheck();
      setTimeout(() => {
        this.copiedId.set(null);
        this.cdr.markForCheck();
      }, 1500);
    } catch {
      this.copiedId.set(null);
    }
  }

  openAddDialog(): void {
    this.dialog
      .open<TemplateFormDialogComponent, TemplateFormDialogData, MessageTemplateRequest>(
        TemplateFormDialogComponent,
        { data: { mode: 'add' }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.add(result);
          this.cdr.markForCheck();
        }
      });
  }

  openEditDialog(template: MessageTemplate): void {
    this.dialog
      .open<TemplateFormDialogComponent, TemplateFormDialogData, MessageTemplateRequest>(
        TemplateFormDialogComponent,
        { data: { mode: 'edit', template }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(template.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(template: MessageTemplate): void {
    this.dialog.open<TemplateViewDialogComponent, TemplateViewDialogData>(
      TemplateViewDialogComponent,
      { data: { template }, width: '640px', maxWidth: '95vw' },
    );
  }

  toggleFavorite(template: MessageTemplate): void {
    this.data.toggleFavorite(template.id);
    this.cdr.markForCheck();
  }

  confirmDelete(template: MessageTemplate): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove template?',
          message: `${template.title} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(template.id);
          this.cdr.markForCheck();
        }
      });
  }
}
