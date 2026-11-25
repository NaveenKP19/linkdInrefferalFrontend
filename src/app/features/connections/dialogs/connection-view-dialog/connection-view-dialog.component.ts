import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { Connection } from '../../../../core/models/connection.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';

export interface ConnectionViewDialogData {
  connection: Connection;
}

@Component({
  selector: 'app-connection-view-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, StatusBadgeComponent, UserAvatarComponent],
  templateUrl: './connection-view-dialog.component.html',
  styleUrl: './connection-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionViewDialogComponent {
  readonly data = inject<ConnectionViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConnectionViewDialogComponent>);

  get connection(): Connection {
    return this.data.connection;
  }

  get fullName(): string {
    return `${this.connection.firstName} ${this.connection.lastName}`.trim();
  }

  close(): void {
    this.dialogRef.close();
  }
}
