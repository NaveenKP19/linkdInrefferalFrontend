import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { Opportunity } from '../../../../core/models/opportunity.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

export interface OpportunityViewDialogData {
  opportunity: Opportunity;
}

@Component({
  selector: 'app-opportunity-view-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, StatusBadgeComponent],
  templateUrl: './opportunity-view-dialog.component.html',
  styleUrl: './opportunity-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OpportunityViewDialogComponent {
  readonly data = inject<OpportunityViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<OpportunityViewDialogComponent>);

  get opportunity(): Opportunity {
    return this.data.opportunity;
  }

  close(): void {
    this.dialogRef.close();
  }
}
