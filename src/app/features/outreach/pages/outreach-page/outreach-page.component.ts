import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';

import { OutreachMessage, OutreachRequest } from '../../../../core/models/outreach.model';
import { FilterDefinition, FilterSelection } from '../../../../core/models/search-filter.model';
import { ProfilesApiService } from '../../../../core/services/profiles-api.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { ConfirmationDialogComponent } from '../../../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import {
  OutreachFormDialogComponent,
  OutreachFormDialogData,
} from '../../dialogs/outreach-form-dialog/outreach-form-dialog.component';
import {
  OutreachMessageDialogComponent,
  OutreachMessageDialogData,
  OutreachMessageDialogResult,
} from '../../dialogs/outreach-message-dialog/outreach-message-dialog.component';
import { OutreachApiService } from '../../services/outreach-api.service';
import {
  OUTREACH_EMAIL_STATUSES,
  OUTREACH_INVITE_STATUSES,
} from '../../utils/outreach-messages';

@Component({
  selector: 'app-outreach-page',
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
    LoadingSpinnerComponent,
    StatusBadgeComponent,
    UserAvatarComponent,
  ],
  templateUrl: './outreach-page.component.html',
  styleUrl: './outreach-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OutreachPageComponent implements OnInit, AfterViewInit {
  readonly data = inject(OutreachApiService);
  private readonly profiles = inject(ProfilesApiService);
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild(MatSort) private sort?: MatSort;
  @ViewChild(MatPaginator) private paginator?: MatPaginator;

  readonly displayedColumns = [
    'name',
    'company',
    'inviteStatus',
    'nextFollowUpAt',
    'emailStatus',
    'actions',
  ];

  readonly filters: FilterDefinition[] = [
    {
      key: 'inviteStatus',
      label: 'Invite status',
      options: [
        { label: 'All invite statuses', value: '' },
        ...OUTREACH_INVITE_STATUSES.map((status) => ({ label: status, value: status })),
      ],
    },
    {
      key: 'emailStatus',
      label: 'Email status',
      options: [
        { label: 'All email statuses', value: '' },
        ...OUTREACH_EMAIL_STATUSES.map((status) => ({ label: status, value: status })),
      ],
    },
  ];

  readonly dataSource = new MatTableDataSource<OutreachMessage>([]);
  readonly search = signal('');
  readonly selectedFilters = signal<Record<string, string>>({
    inviteStatus: '',
    emailStatus: '',
  });

  readonly filteredMessages = computed(() => {
    const term = this.search().trim().toLowerCase();
    const filters = this.selectedFilters();
    const inviteStatus = filters['inviteStatus'];
    const emailStatus = filters['emailStatus'];

    return this.data.messages().filter((message) => {
      const matchesTerm =
        !term ||
        [
          message.contactName,
          message.company,
          message.email,
          message.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);
      const matchesInvite = !inviteStatus || message.inviteStatus === inviteStatus;
      const matchesEmail = !emailStatus || message.emailStatus === emailStatus;
      return matchesTerm && matchesInvite && matchesEmail;
    });
  });

  constructor() {
    effect(() => {
      this.dataSource.data = this.filteredMessages();
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    const status = query.get('status');
    if (status) {
      if (status === 'all') {
        this.selectedFilters.update((current) => ({ ...current, inviteStatus: '', emailStatus: '' }));
      } else if (status === 'emailSent') {
        this.selectedFilters.update((current) => ({ ...current, emailStatus: 'Sent' }));
      } else {
        this.selectedFilters.update((current) => ({ ...current, inviteStatus: status }));
      }
    }

    const connectionId = query.get('connectionId');
    if (connectionId) {
      this.openAddDialog({
        connectionId: Number(connectionId),
        contactName: query.get('name') ?? '',
        company: query.get('company') ?? '',
        profileUrl: query.get('profileUrl') ?? '',
        email: query.get('email') ?? '',
      });
      this.router.navigate([], { relativeTo: this.route, replaceUrl: true, queryParams: {} });
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort ?? null;
    this.dataSource.paginator = this.paginator ?? null;
  }

  refresh(): void {
    this.data.load();
    this.data.loadSummary();
  }

  onSearchChange(value: string): void {
    this.search.set(value);
  }

  onFilterChange(selection: FilterSelection): void {
    this.selectedFilters.update((current) => ({ ...current, [selection.key]: selection.value }));
  }

  clearFilters(): void {
    this.search.set('');
    this.selectedFilters.set({ inviteStatus: '', emailStatus: '' });
  }

  fullName(message: OutreachMessage): string {
    return message.contactName || 'Unnamed contact';
  }

  formatDate(value: string | null): string {
    if (!value) {
      return '—';
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }

  openLinkedIn(message: OutreachMessage): void {
    if (message.profileUrl) {
      window.open(message.profileUrl, '_blank', 'noopener,noreferrer');
    }
  }

  downloadResume(): void {
    this.profiles.downloadFile('resume');
  }

  openAddDialog(prefill: Partial<OutreachRequest> = {}): void {
    this.dialog
      .open<OutreachFormDialogComponent, OutreachFormDialogData, OutreachRequest>(
        OutreachFormDialogComponent,
        { data: { mode: 'add', prefill }, width: '760px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.add(result);
        }
      });
  }

  openEditDialog(message: OutreachMessage): void {
    this.dialog
      .open<OutreachFormDialogComponent, OutreachFormDialogData, OutreachRequest>(
        OutreachFormDialogComponent,
        { data: { mode: 'edit', outreach: message }, width: '760px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.data.update(message.id, result);
        }
      });
  }

  openMessageDialog(message: OutreachMessage, kind: OutreachMessageDialogData['kind'] = 'referral'): void {
    this.dialog
      .open<OutreachMessageDialogComponent, OutreachMessageDialogData, OutreachMessageDialogResult>(
        OutreachMessageDialogComponent,
        { data: { outreach: message, kind }, width: '760px', maxWidth: '95vw' },
      )
      .afterClosed()
      .subscribe((result) => {
        if (!result) {
          return;
        }
        const override: Partial<OutreachRequest> = { [result.field]: result.text };
        if (result.kind === 'email') {
          override.emailStatus = 'Queued';
        }
        this.data.update(message.id, this.toRequest(message, override));
      });
  }

  confirmDelete(message: OutreachMessage): void {
    this.dialog
      .open(ConfirmationDialogComponent, {
        data: {
          title: 'Remove outreach record?',
          message: `${this.fullName(message)} will be permanently removed.`,
          confirmLabel: 'Remove',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.data.remove(message.id);
        }
      });
  }

  async copyText(value: string): Promise<void> {
    if (value) {
      await navigator.clipboard.writeText(value);
    }
  }

  markEmailSent(message: OutreachMessage): void {
    this.data.update(
      message.id,
      this.toRequest(message, {
        emailStatus: 'Sent',
        emailSentAt: new Date().toISOString(),
        lastContactedAt: new Date().toISOString(),
      }),
    );
  }

  private toRequest(source: OutreachMessage, overrides: Partial<OutreachRequest> = {}): OutreachRequest {
    return {
      connectionId: source.connectionId,
      contactName: source.contactName,
      company: source.company,
      profileUrl: source.profileUrl,
      email: source.email,
      inviteStatus: source.inviteStatus,
      inviteNote: source.inviteNote,
      referralMessage: source.referralMessage,
      inviteSentAt: source.inviteSentAt,
      acceptedAt: source.acceptedAt,
      lastContactedAt: source.lastContactedAt,
      nextFollowUpAt: source.nextFollowUpAt,
      emailSubject: source.emailSubject,
      emailBody: source.emailBody,
      emailStatus: source.emailStatus,
      emailSentAt: source.emailSentAt,
      notes: source.notes,
      ...overrides,
    };
  }
}
