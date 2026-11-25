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

import { Campaign, CampaignRequest, CampaignStatus } from '../../../../core/models/campaign.model';
import { FilterDefinition, FilterSelection } from '../../../../core/models/search-filter.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { CAMPAIGN_STATUSES } from '../../mocks/campaigns.mock';
import {
  CampaignFormDialogComponent,
  CampaignFormDialogData,
} from '../../dialogs/campaign-form-dialog/campaign-form-dialog.component';
import {
  CampaignViewDialogComponent,
  CampaignViewDialogData,
} from '../../dialogs/campaign-view-dialog/campaign-view-dialog.component';
import { CampaignsApiService } from '../../services/campaigns-api.service';

@Component({
  selector: 'app-campaigns-page',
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
  templateUrl: './campaigns-page.component.html',
  styleUrl: './campaigns-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignsPageComponent implements AfterViewInit {
  readonly data = inject(CampaignsApiService);

  @ViewChild(MatSort) private sort?: MatSort;
  @ViewChild(MatPaginator) private paginator?: MatPaginator;

  readonly displayedColumns = [
    'name',
    'channel',
    'audience',
    'status',
    'responses',
    'scheduledDate',
    'actions',
  ];

  readonly filters: FilterDefinition[] = [
    {
      key: 'status',
      label: 'Status',
      options: CAMPAIGN_STATUSES.map((status) => ({ label: status, value: status })),
    },
    {
      key: 'channel',
      label: 'Channel',
      options: [
        { label: 'LinkedIn Message', value: 'LinkedIn Message' },
        { label: 'Email', value: 'Email' },
        { label: 'InMail', value: 'InMail' },
        { label: 'Manual', value: 'Manual' },
      ],
    },
  ];

  readonly dataSource = new MatTableDataSource<Campaign>([]);
  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});

  readonly filteredCampaigns = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selected = this.selectedFilters();

    return this.data.campaigns().filter((campaign) => {
      const matchesTerm =
        !term ||
        [
          campaign.name,
          campaign.description,
          campaign.audience,
          campaign.channel,
          campaign.status,
          campaign.tags.join(' '),
          campaign.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesStatus = !selected['status'] || campaign.status === selected['status'];
      const matchesChannel = !selected['channel'] || campaign.channel === selected['channel'];

      return matchesTerm && matchesStatus && matchesChannel;
    });
  });

  readonly hasActiveFilters = computed(
    () => this.search().length > 0 || Object.values(this.selectedFilters()).some(Boolean),
  );

  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredCampaigns();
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

  responseRate(campaign: Campaign): number {
    return campaign.sentCount === 0
      ? 0
      : Math.round((campaign.responseCount / campaign.sentCount) * 100);
  }

  openAddDialog(): void {
    this.dialog
      .open<CampaignFormDialogComponent, CampaignFormDialogData, CampaignRequest>(
        CampaignFormDialogComponent,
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

  openEditDialog(campaign: Campaign): void {
    this.dialog
      .open<CampaignFormDialogComponent, CampaignFormDialogData, CampaignRequest>(
        CampaignFormDialogComponent,
        { data: { mode: 'edit', campaign }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(campaign.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(campaign: Campaign): void {
    this.dialog.open<CampaignViewDialogComponent, CampaignViewDialogData>(
      CampaignViewDialogComponent,
      { data: { campaign }, width: '620px', maxWidth: '95vw' },
    );
  }

  markStatus(campaign: Campaign, status: CampaignStatus): void {
    this.data.update(campaign.id, { ...this.toRequest(campaign), status });
    this.cdr.markForCheck();
  }

  confirmDelete(campaign: Campaign): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove campaign?',
          message: `${campaign.name} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(campaign.id);
          this.cdr.markForCheck();
        }
      });
  }

  private toRequest(campaign: Campaign): CampaignRequest {
    const { id: _id, createdAt: _createdAt, ...value } = campaign;
    return value;
  }
}
