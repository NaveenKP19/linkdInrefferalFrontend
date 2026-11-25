import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { FollowUp } from '../../../../core/models/follow-up.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

export interface FollowUpViewDialogData {
  followUp: FollowUp;
}

@Component({
  selector: 'app-follow-up-view-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, StatusBadgeComponent],
  templateUrl: './follow-up-view-dialog.component.html',
  styleUrl: './follow-up-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FollowUpViewDialogComponent {
  readonly data = inject<FollowUpViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<FollowUpViewDialogComponent>);

  get followUp(): FollowUp {
    return this.data.followUp;
  }

  close(): void {
    this.dialogRef.close();
  }
}
