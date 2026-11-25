import { DatePipe, NgClass } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';

import { FollowUp, FollowUpRequest } from '../../../../core/models/follow-up.model';
import { FilterDefinition, FilterSelection } from '../../../../core/models/search-filter.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { FOLLOW_UP_PRIORITIES } from '../../mocks/follow-ups.mock';
import {
  FollowUpFormDialogComponent,
  FollowUpFormDialogData,
} from '../../dialogs/follow-up-form-dialog/follow-up-form-dialog.component';
import {
  FollowUpViewDialogComponent,
  FollowUpViewDialogData,
} from '../../dialogs/follow-up-view-dialog/follow-up-view-dialog.component';
import { FollowUpsApiService } from '../../services/follow-ups-api.service';

@Component({
  selector: 'app-follow-ups-page',
  standalone: true,
  imports: [
    DatePipe,
    NgClass,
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
  templateUrl: './follow-ups-page.component.html',
  styleUrl: './follow-ups-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FollowUpsPageComponent implements OnInit, AfterViewInit {
  readonly data = inject(FollowUpsApiService);

  @ViewChild(MatSort) private sort?: MatSort;
  @ViewChild(MatPaginator) private paginator?: MatPaginator;

  readonly displayedColumns = [
    'contact',
    'company',
    'dueDate',
    'status',
    'priority',
    'message',
    'actions',
  ];

  readonly filters: FilterDefinition[] = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'Due today', value: 'Due Today' },
        { label: 'Overdue', value: 'Overdue' },
        { label: 'Upcoming', value: 'Upcoming' },
        { label: 'Completed', value: 'Completed' },
      ],
    },
    {
      key: 'priority',
      label: 'Priority',
      options: FOLLOW_UP_PRIORITIES.map((priority) => ({ label: priority, value: priority })),
    },
  ];

  readonly dataSource = new MatTableDataSource<FollowUp>([]);
  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});

  readonly filteredFollowUps = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selected = this.selectedFilters();

    return this.data.followUps().filter((followUp) => {
      const matchesTerm =
        !term ||
        [
          followUp.contactName,
          followUp.company,
          followUp.status,
          followUp.priority,
          followUp.message,
          followUp.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesStatus = !selected['status'] || followUp.status === selected['status'];
      const matchesPriority =
        !selected['priority'] || followUp.priority === selected['priority'];

      return matchesTerm && matchesStatus && matchesPriority;
    });
  });

  readonly hasActiveFilters = computed(
    () => this.search().length > 0 || Object.values(this.selectedFilters()).some(Boolean),
  );

  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredFollowUps();
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    if (query.keys.length === 0) {
      return;
    }

    const initial: Partial<FollowUpRequest> = {};
    const contactName = query.get('contactName');
    const company = query.get('company');
    const date = query.get('date');
    const requestId = Number(query.get('requestId'));

    if (contactName) {
      initial.contactName = contactName;
    }
    if (company) {
      initial.company = company;
    }
    if (date) {
      initial.dueDate = date;
    }
    if (Number.isFinite(requestId) && requestId > 0) {
      initial.relatedRequestId = requestId;
    }

    this.openAddDialog(initial);
    this.router.navigate(['/follow-ups'], { replaceUrl: true, queryParams: {} });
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

  dueClass(followUp: FollowUp): string {
    if (followUp.status === 'Completed') {
      return 'text-success';
    }
    if (followUp.status === 'Overdue') {
      return 'text-danger';
    }
    if (followUp.status === 'Due Today') {
      return 'text-warning-emphasis';
    }
    return '';
  }

  priorityClass(priority: string): string {
    return `follow-ups-table__priority--${priority.toLowerCase()}`;
  }

  openAddDialog(initial?: Partial<FollowUpRequest>): void {
    this.dialog
      .open<FollowUpFormDialogComponent, FollowUpFormDialogData, FollowUpRequest>(
        FollowUpFormDialogComponent,
        { data: { mode: 'add', initial }, width: '620px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.add(result);
          this.cdr.markForCheck();
        }
      });
  }

  openEditDialog(followUp: FollowUp): void {
    this.dialog
      .open<FollowUpFormDialogComponent, FollowUpFormDialogData, FollowUpRequest>(
        FollowUpFormDialogComponent,
        { data: { mode: 'edit', followUp }, width: '620px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(followUp.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(followUp: FollowUp): void {
    this.dialog.open<FollowUpViewDialogComponent, FollowUpViewDialogData>(
      FollowUpViewDialogComponent,
      { data: { followUp }, width: '560px', maxWidth: '95vw' },
    );
  }

  complete(followUp: FollowUp): void {
    this.data.complete(followUp.id);
    this.cdr.markForCheck();
  }

  reopen(followUp: FollowUp): void {
    this.data.reopen(followUp.id);
    this.cdr.markForCheck();
  }

  createReferral(followUp: FollowUp): void {
    this.router.navigate(['/referrals'], {
      queryParams: {
        name: followUp.contactName,
        company: followUp.company,
      },
    });
  }

  confirmDelete(followUp: FollowUp): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove follow-up?',
          message: `The reminder for ${followUp.contactName} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(followUp.id);
          this.cdr.markForCheck();
        }
      });
  }
}
