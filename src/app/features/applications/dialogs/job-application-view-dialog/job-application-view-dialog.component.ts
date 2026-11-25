import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { JobApplication } from '../../../../core/models/job-application.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

export interface JobApplicationViewDialogData {
  application: JobApplication;
}

@Component({
  selector: 'app-job-application-view-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, StatusBadgeComponent],
  templateUrl: './job-application-view-dialog.component.html',
  styleUrl: './job-application-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobApplicationViewDialogComponent {
  readonly data = inject<JobApplicationViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<JobApplicationViewDialogComponent>);

  get application(): JobApplication {
    return this.data.application;
  }

  close(): void {
    this.dialogRef.close();
  }
}
