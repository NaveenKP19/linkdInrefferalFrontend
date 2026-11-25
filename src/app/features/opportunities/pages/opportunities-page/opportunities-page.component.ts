import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, effect, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';

import {
  Opportunity,
  OpportunityRequest,
} from '../../../../core/models/opportunity.model';
import {
  FilterDefinition,
  FilterSelection,
} from '../../../../core/models/search-filter.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import {
  OpportunityFormDialogComponent,
  OpportunityFormDialogData,
} from '../../dialogs/opportunity-form-dialog/opportunity-form-dialog.component';
import {
  OpportunityViewDialogComponent,
  OpportunityViewDialogData,
} from '../../dialogs/opportunity-view-dialog/opportunity-view-dialog.component';
import { OpportunitiesApiService } from '../../services/opportunities-api.service';

@Component({
  selector: 'app-opportunities-page',
  standalone: true,
  imports: [
    NgClass,
    MatMenuModule,
    PageHeaderComponent,
    StatCardComponent,
    SearchFilterComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './opportunities-page.component.html',
  styleUrl: './opportunities-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OpportunitiesPageComponent {
  readonly data = inject(OpportunitiesApiService);

  readonly filters: FilterDefinition[] = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'New', value: 'New' },
        { label: 'Shortlisted', value: 'Shortlisted' },
        { label: 'In Progress', value: 'In Progress' },
        { label: 'Archived', value: 'Archived' },
      ],
    },
    {
      key: 'workMode',
      label: 'Work mode',
      options: [
        { label: 'Remote', value: 'Remote' },
        { label: 'Hybrid', value: 'Hybrid' },
        { label: 'On-site', value: 'On-site' },
      ],
    },
  ];

  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({});

  readonly filteredOpportunities = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selected = this.selectedFilters();

    return this.data.opportunities().filter((opportunity) => {
      const matchesTerm =
        !term ||
        [
          opportunity.company,
          opportunity.role,
          opportunity.location,
          opportunity.employmentType,
          opportunity.workMode,
          opportunity.contactName,
          opportunity.tags.join(' '),
          opportunity.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        !selected['status'] || opportunity.status === selected['status'];
      const matchesWorkMode =
        !selected['workMode'] || opportunity.workMode === selected['workMode'];

      return matchesTerm && matchesStatus && matchesWorkMode;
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
      this.filteredOpportunities();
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

  scoreClass(score: number): string {
    if (score >= 85) {
      return 'opportunity-card__score--high';
    }
    if (score >= 70) {
      return 'opportunity-card__score--medium';
    }
    return 'opportunity-card__score--low';
  }

  openAddDialog(): void {
    this.dialog
      .open<OpportunityFormDialogComponent, OpportunityFormDialogData, OpportunityRequest>(
        OpportunityFormDialogComponent,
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

  openEditDialog(opportunity: Opportunity): void {
    this.dialog
      .open<OpportunityFormDialogComponent, OpportunityFormDialogData, OpportunityRequest>(
        OpportunityFormDialogComponent,
        { data: { mode: 'edit', opportunity }, width: '720px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(opportunity.id, result);
          this.cdr.markForCheck();
        }
      });
  }

  openViewDialog(opportunity: Opportunity): void {
    this.dialog.open<OpportunityViewDialogComponent, OpportunityViewDialogData>(
      OpportunityViewDialogComponent,
      { data: { opportunity }, width: '620px', maxWidth: '95vw' },
    );
  }

  archive(opportunity: Opportunity): void {
    this.data.update(opportunity.id, { ...this.toRequest(opportunity), status: 'Archived' });
    this.cdr.markForCheck();
  }

  confirmDelete(opportunity: Opportunity): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove opportunity?',
          message: `${opportunity.role} at ${opportunity.company} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(opportunity.id);
          this.cdr.markForCheck();
        }
      });
  }

  createReferral(opportunity: Opportunity): void {
    this.router.navigate(['/referrals'], {
      queryParams: {
        opportunityId: opportunity.id,
        company: opportunity.company,
        role: opportunity.role,
      },
    });
  }

  openPosting(opportunity: Opportunity): void {
    if (opportunity.postingUrl) {
      window.open(opportunity.postingUrl, '_blank', 'noopener,noreferrer');
    }
  }

  private toRequest(opportunity: Opportunity): OpportunityRequest {
    const { id: _id, createdAt: _createdAt, ...request } = opportunity;
    return request;
  }
}
