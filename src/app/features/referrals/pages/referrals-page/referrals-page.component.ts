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

import {
  ReferralRequest,
  ReferralRequestRequest,
  ReferralStatus,
} from '../../../../core/models/referral-request.model';
import { FilterDefinition, FilterSelection } from '../../../../core/models/search-filter.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { REFERRAL_STATUSES } from '../../mocks/referral-requests.mock';
import {
  ReferralRequestFormDialogComponent,
  ReferralRequestFormDialogData,
} from '../../dialogs/referral-request-form-dialog/referral-request-form-dialog.component';
import {
  ReferralRequestViewDialogComponent,
  ReferralRequestViewDialogData,
} from '../../dialogs/referral-request-view-dialog/referral-request-view-dialog.component';
import { ReferralsApiService } from '../../services/referrals-api.service';

@Component({
  selector: 'app-referrals-page',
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
  templateUrl: './referrals-page.component.html',
  styleUrl: './referrals-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferralsPageComponent implements OnInit, AfterViewInit {
  readonly data = inject(ReferralsApiService);

  @ViewChild(MatSort) private sort?: MatSort;
  @ViewChild(MatPaginator) private paginator?: MatPaginator;

  readonly displayedColumns = [
    'contact',
    'company',
    'position',
    'status',
    'requestDate',
    'followUpDate',
    'actions',
  ];

  readonly filters: FilterDefinition[] = [
    {
      key: 'status',
      label: 'Status',
      options: REFERRAL_STATUSES.map((status) => ({ label: status, value: status })),
    },
  ];

  readonly dataSource = new MatTableDataSource<ReferralRequest>([]);
  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});

  readonly filteredRequests = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.selectedFilters()['status'];

    return this.data.requests().filter((request) => {
      const matchesTerm =
        !term ||
        [
          request.contactName,
          request.company,
          request.position,
          request.status,
          request.message,
          request.notes,
          request.tags.join(' '),
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);

      return matchesTerm && (!status || request.status === status);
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
      this.dataSource.data = this.filteredRequests();
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    if (query.keys.length === 0) {
      return;
    }

    const initial: Partial<ReferralRequestRequest> = {};
    const name = query.get('name');
    const company = query.get('company');
    const role = query.get('role');
    const connectionId = Number(query.get('connectionId'));
    const opportunityId = Number(query.get('opportunityId'));

    if (name) {
      initial.contactName = name;
    }
    if (company) {
      initial.company = company;
    }
    if (role) {
      initial.position = role;
    }
    if (Number.isFinite(connectionId) && connectionId > 0) {
      initial.connectionId = connectionId;
    }
    if (Number.isFinite(opportunityId) && opportunityId > 0) {
      initial.opportunityId = opportunityId;
    }

    this.openAddDialog(initial);
    this.router.navigate(['/referrals'], { replaceUrl: true, queryParams: {} });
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

  followUpClass(date: string | undefined): string {
    if (!date) {
      return 'text-muted';
    }
    return new Date(date).getTime() < Date.now() ? 'text-danger' : '';
  }

  openAddDialog(initial?: Partial<ReferralRequestRequest>): void {
    this.dialog
      .open<ReferralRequestFormDialogComponent, ReferralRequestFormDialogData, ReferralRequestRequest>(
        ReferralRequestFormDialogComponent,
        { data: { mode: 'add', initial }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.add(result);
          this.cdr.markForCheck();
        }
      });
  }

  openEditDialog(request: ReferralRequest): void {
    this.dialog
      .open<ReferralRequestFormDialogComponent, ReferralRequestFormDialogData, ReferralRequestRequest>(
        ReferralRequestFormDialogComponent,
        { data: { mode: 'edit', request }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(request.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(request: ReferralRequest): void {
    this.dialog.open<ReferralRequestViewDialogComponent, ReferralRequestViewDialogData>(
      ReferralRequestViewDialogComponent,
      { data: { request }, width: '620px', maxWidth: '95vw' },
    );
  }

  markStatus(request: ReferralRequest, status: ReferralStatus): void {
    this.data.update(request.id, { ...this.toRequest(request), status });
    this.cdr.markForCheck();
  }

  createFollowUp(request: ReferralRequest): void {
    this.router.navigate(['/follow-ups'], {
      queryParams: {
        requestId: request.id,
        contactName: request.contactName,
        company: request.company,
        date: request.followUpDate ?? '',
      },
    });
  }

  confirmDelete(request: ReferralRequest): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove referral request?',
          message: `The request to ${request.contactName} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(request.id);
          this.cdr.markForCheck();
        }
      });
  }

  private toRequest(request: ReferralRequest): ReferralRequestRequest {
    const { id: _id, lastUpdated: _lastUpdated, ...value } = request;
    return value;
  }
}
