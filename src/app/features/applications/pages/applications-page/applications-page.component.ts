import { DatePipe } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import {
  ApplicationStatus,
  JobApplication,
  JobApplicationRequest,
} from '../../../../core/models/job-application.model';
import { FilterDefinition, FilterSelection } from '../../../../core/models/search-filter.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { APPLICATION_STATUSES } from '../../mocks/job-applications.mock';
import {
  JobApplicationFormDialogComponent,
  JobApplicationFormDialogData,
} from '../../dialogs/job-application-form-dialog/job-application-form-dialog.component';
import {
  JobApplicationViewDialogComponent,
  JobApplicationViewDialogData,
} from '../../dialogs/job-application-view-dialog/job-application-view-dialog.component';
import { ApplicationsApiService } from '../../services/applications-api.service';

@Component({
  selector: 'app-applications-page',
  standalone: true,
  imports: [
    DatePipe,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    PageHeaderComponent,
    StatCardComponent,
    SearchFilterComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './applications-page.component.html',
  styleUrl: './applications-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationsPageComponent implements AfterViewInit {
  readonly data = inject(ApplicationsApiService);

  @ViewChild(MatSort) private sort?: MatSort;
  @ViewChild(MatPaginator) private paginator?: MatPaginator;

  readonly displayedColumns = [
    'company',
    'role',
    'location',
    'status',
    'appliedDate',
    'lastUpdated',
    'actions',
  ];

  readonly filters: FilterDefinition[] = [
    {
      key: 'status',
      label: 'Status',
      options: APPLICATION_STATUSES.map((status) => ({ label: status, value: status })),
    },
  ];

  readonly dataSource = new MatTableDataSource<JobApplication>([]);
  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});

  readonly filteredApplications = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.selectedFilters()['status'];

    return this.data.applications().filter((application) => {
      const matchesTerm =
        !term ||
        [
          application.company,
          application.role,
          application.location,
          application.status,
          application.notes,
          application.tags.join(' '),
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);

      return matchesTerm && (!status || application.status === status);
    });
  });

  readonly hasActiveFilters = computed(
    () => this.search().length > 0 || Object.values(this.selectedFilters()).some(Boolean),
  );

  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredApplications();
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort ?? null;
    this.dataSource.paginator = this.paginator ?? null;
    this.cdr.markForCheck();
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

  openAddDialog(): void {
    this.dialog
      .open<
        JobApplicationFormDialogComponent,
        JobApplicationFormDialogData,
        JobApplicationRequest
      >(JobApplicationFormDialogComponent, {
        data: { mode: 'add' },
        width: '720px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.add(result);
          this.cdr.markForCheck();
        }
      });
  }

  openEditDialog(application: JobApplication): void {
    this.dialog
      .open<
        JobApplicationFormDialogComponent,
        JobApplicationFormDialogData,
        JobApplicationRequest
      >(JobApplicationFormDialogComponent, {
        data: { mode: 'edit', application },
        width: '720px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(application.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(application: JobApplication): void {
    this.dialog.open<JobApplicationViewDialogComponent, JobApplicationViewDialogData>(
      JobApplicationViewDialogComponent,
      { data: { application }, width: '620px', maxWidth: '95vw' },
    );
  }

  markStatus(application: JobApplication, status: ApplicationStatus): void {
    this.data.update(application.id, { ...this.toRequest(application), status });
    this.cdr.markForCheck();
  }

  openPosting(application: JobApplication): void {
    if (application.postingUrl) {
      window.open(application.postingUrl, '_blank', 'noopener,noreferrer');
    }
  }

  confirmDelete(application: JobApplication): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove application?',
          message: `${application.role} at ${application.company} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(application.id);
          this.cdr.markForCheck();
        }
      });
  }

  private toRequest(application: JobApplication): JobApplicationRequest {
    const { id: _id, lastUpdated: _lastUpdated, ...value } = application;
    return value;
  }
}
