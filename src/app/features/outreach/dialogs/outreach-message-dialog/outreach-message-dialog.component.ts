import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

import { OutreachMessage, OutreachMessageKind } from '../../../../core/models/outreach.model';
import { ProfilesApiService } from '../../../../core/services/profiles-api.service';
import {
  OUTREACH_MESSAGE_KINDS,
  generateOutreachMessage,
  outreachMessageLabel,
} from '../../utils/outreach-messages';

export interface OutreachMessageDialogData {
  outreach: OutreachMessage;
  kind?: OutreachMessageKind;
}

export interface OutreachMessageDialogResult {
  field: 'inviteNote' | 'referralMessage' | 'emailBody' | 'notes';
  text: string;
  kind: OutreachMessageKind;
}

@Component({
  selector: 'app-outreach-message-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './outreach-message-dialog.component.html',
  styleUrl: './outreach-message-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OutreachMessageDialogComponent {
  readonly data = inject<OutreachMessageDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<OutreachMessageDialogComponent, OutreachMessageDialogResult>);
  readonly profiles = inject(ProfilesApiService);

  readonly kinds = OUTREACH_MESSAGE_KINDS;
  readonly kindLabel = outreachMessageLabel;
  readonly copied = signal(false);

  readonly kind = signal<OutreachMessageKind>(this.data.kind ?? 'referral');
  readonly text = new FormControl(
    generateOutreachMessage(this.data.outreach, this.data.kind ?? 'referral'),
    { nonNullable: true },
  );

  onKindChange(event: MatSelectChange): void {
    const kind = event.value as OutreachMessageKind;
    this.kind.set(kind);
    this.text.setValue(generateOutreachMessage(this.data.outreach, kind));
    this.copied.set(false);
  }

  regenerate(): void {
    this.text.setValue(generateOutreachMessage(this.data.outreach, this.kind()));
  }

  async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.text.value);
    this.copied.set(true);
  }

  save(): void {
    this.dialogRef.close({
      field: this.fieldFor(this.kind()),
      text: this.text.value,
      kind: this.kind(),
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  private fieldFor(kind: OutreachMessageKind): OutreachMessageDialogResult['field'] {
    if (kind === 'invite') {
      return 'inviteNote';
    }
    if (kind === 'referral') {
      return 'referralMessage';
    }
    if (kind === 'email') {
      return 'emailBody';
    }
    return 'notes';
  }
}
