import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { Campaign } from '../../../../core/models/campaign.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

export interface CampaignViewDialogData {
  campaign: Campaign;
}

@Component({
  selector: 'app-campaign-view-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, StatusBadgeComponent],
  templateUrl: './campaign-view-dialog.component.html',
  styleUrl: './campaign-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignViewDialogComponent {
  readonly data = inject<CampaignViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<CampaignViewDialogComponent>);

  get campaign(): Campaign {
    return this.data.campaign;
  }

  get responseRate(): number {
    return this.campaign.sentCount === 0
      ? 0
      : Math.round((this.campaign.responseCount / this.campaign.sentCount) * 100);
  }

  close(): void {
    this.dialogRef.close();
  }
}
