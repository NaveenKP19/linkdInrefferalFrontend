import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { ReferralRequest } from '../../../../core/models/referral-request.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

export interface ReferralRequestViewDialogData {
  request: ReferralRequest;
}

@Component({
  selector: 'app-referral-request-view-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, StatusBadgeComponent],
  templateUrl: './referral-request-view-dialog.component.html',
  styleUrl: './referral-request-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferralRequestViewDialogComponent {
  readonly data = inject<ReferralRequestViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ReferralRequestViewDialogComponent>);

  get request(): ReferralRequest {
    return this.data.request;
  }

  close(): void {
    this.dialogRef.close();
  }
}
