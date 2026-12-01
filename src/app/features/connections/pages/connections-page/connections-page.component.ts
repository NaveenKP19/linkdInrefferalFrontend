import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, effect, inject, signal, AfterViewInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import {
  Connection,
  ConnectionImportError,
  ConnectionRequest,
} from '../../../../core/models/connection.model';
import {
  FilterDefinition,
  FilterSelection,
} from '../../../../core/models/search-filter.model';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import {
  ConnectionFormDialogComponent,
  ConnectionFormDialogData,
} from '../../dialogs/connection-form-dialog/connection-form-dialog.component';
import {
  ConnectionViewDialogComponent,
  ConnectionViewDialogData,
} from '../../dialogs/connection-view-dialog/connection-view-dialog.component';
import { ConnectionsApiService } from '../../services/connections-api.service';

@Component({
  selector: 'app-connections-page',
  standalone: true,
  imports: [
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    PageHeaderComponent,
    StatCardComponent,
    SearchFilterComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    UserAvatarComponent,
  ],
  templateUrl: './connections-page.component.html',
  styleUrl: './connections-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionsPageComponent implements AfterViewInit {
  readonly data = inject(ConnectionsApiService);

  @ViewChild(MatSort) private sort?: MatSort;
  @ViewChild(MatPaginator) private paginator?: MatPaginator;

  readonly displayedColumns = [
    'name',
    'company',
    'jobTitle',
    'location',
    'strength',
    'tags',
    'actions',
  ];

  readonly filters: FilterDefinition[] = [
    {
      key: 'category',
      label: 'Category',
      options: [
        { label: 'Employee', value: 'Employee' },
        { label: 'Recruiter', value: 'Recruiter' },
        { label: 'Hiring Manager', value: 'Hiring Manager' },
        { label: 'Alumni', value: 'Alumni' },
        { label: 'Friend', value: 'Friend' },
        { label: 'Other', value: 'Other' },
      ],
    },
    {
      key: 'strength',
      label: 'Strength',
      options: [
        { label: 'Strong', value: 'Strong' },
        { label: 'Moderate', value: 'Moderate' },
        { label: 'Weak', value: 'Weak' },
      ],
    },
  ];

  readonly dataSource = new MatTableDataSource<Connection>([]);
  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});
  readonly importing = signal(false);
  readonly exporting = signal(false);
  readonly importMessage = signal('');
  readonly importError = signal('');
  readonly importErrors = signal<ConnectionImportError[]>([]);

  readonly filteredConnections = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selected = this.selectedFilters();

    return this.data.connections().filter((connection) => {
      const matchesTerm =
        !term ||
        [
          this.fullName(connection),
          connection.email,
          connection.company,
          connection.jobTitle,
          connection.location,
          connection.category,
          connection.tags.join(' '),
          connection.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesCategory =
        !selected['category'] || connection.category === selected['category'];
      const matchesStrength =
        !selected['strength'] || connection.strength === selected['strength'];

      return matchesTerm && matchesCategory && matchesStrength;
    });
  });

  readonly hasActiveFilters = computed(
    () => this.search().length > 0 || Object.values(this.selectedFilters()).some(Boolean),
  );

  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredConnections();
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort ?? null;
    this.dataSource.paginator = this.paginator ?? null;
    this.cdr.markForCheck();
  }

  fullName(connection: Connection): string {
    return `${connection.firstName} ${connection.lastName}`.trim();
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

  onCsvSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) {
      return;
    }

    this.importMessage.set('');
    this.importError.set('');
    this.importErrors.set([]);
    this.importing.set(true);

    this.data
      .importCsv(file)
      .pipe(
        finalize(() => {
          this.importing.set(false);
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (result) => {
          const skippedText = result.skipped
            ? ` ${result.skipped} row${result.skipped === 1 ? '' : 's'} skipped.`
            : '';
          this.importMessage.set(`Imported ${result.imported} connection${result.imported === 1 ? '' : 's'}.${skippedText}`);
          this.importErrors.set(result.errors);

          if (result.imported > 0) {
            this.data.load();
          }

          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.importError.set(apiErrorMessage(error, 'Unable to import the CSV file.'));
          this.cdr.markForCheck();
        },
      });
  }

  exportCsv(): void {
    this.importMessage.set('');
    this.importError.set('');
    this.importErrors.set([]);
    this.exporting.set(true);

    this.data
      .exportCsv()
      .pipe(
        finalize(() => {
          this.exporting.set(false);
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `connections-${new Date().toISOString().slice(0, 10)}.csv`;
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.importError.set(apiErrorMessage(error, 'Unable to export connections.'));
          this.cdr.markForCheck();
        },
      });
  }

  openAddDialog(): void {
    this.dialog
      .open<ConnectionFormDialogComponent, ConnectionFormDialogData, ConnectionRequest>(
        ConnectionFormDialogComponent,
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

  openEditDialog(connection: Connection): void {
    this.dialog
      .open<ConnectionFormDialogComponent, ConnectionFormDialogData, ConnectionRequest>(
        ConnectionFormDialogComponent,
        { data: { mode: 'edit', connection }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(connection.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(connection: Connection): void {
    this.dialog.open<ConnectionViewDialogComponent, ConnectionViewDialogData>(
      ConnectionViewDialogComponent,
      { data: { connection }, width: '620px', maxWidth: '95vw' },
    );
  }

  confirmDelete(connection: Connection): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove connection?',
          message: `${this.fullName(connection)} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(connection.id);
          this.cdr.markForCheck();
        }
      });
  }

  createReferral(connection: Connection): void {
    this.router.navigate(['/referrals'], {
      queryParams: {
        connectionId: connection.id,
        name: this.fullName(connection),
      },
    });
  }

  createOutreach(connection: Connection): void {
    this.router.navigate(['/outreach'], {
      queryParams: {
        connectionId: connection.id,
        name: this.fullName(connection),
        company: connection.company,
        profileUrl: connection.linkedinProfileUrl,
        email: connection.email,
      },
    });
  }

  openLinkedIn(connection: Connection): void {
    window.open(connection.linkedinProfileUrl, '_blank', 'noopener,noreferrer');
  }
}
