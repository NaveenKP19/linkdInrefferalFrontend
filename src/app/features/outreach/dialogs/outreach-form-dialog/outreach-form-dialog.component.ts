import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { OutreachMessage, OutreachRequest } from '../../../../core/models/outreach.model';
import { linkedinUrlValidator } from '../../../../shared/validators/form.validators';
import {
  OUTREACH_EMAIL_STATUSES,
  OUTREACH_INVITE_STATUSES,
} from '../../utils/outreach-messages';

export interface OutreachFormDialogData {
  mode: 'add' | 'edit';
  outreach?: OutreachMessage;
  prefill?: Partial<OutreachRequest>;
}

type OutreachFormValue = {
  contactName: string;
  company: string;
  profileUrl: string;
  email: string;
  inviteStatus: string;
  inviteNote: string;
  referralMessage: string;
  inviteSentAt: string;
  nextFollowUpAt: string;
  emailSubject: string;
  emailBody: string;
  emailStatus: string;
  notes: string;
};

@Component({
  selector: 'app-outreach-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './outreach-form-dialog.component.html',
  styleUrl: './outreach-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OutreachFormDialogComponent {
  readonly data = inject<OutreachFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<OutreachFormDialogComponent>);

  readonly inviteStatuses = OUTREACH_INVITE_STATUSES;
  readonly emailStatuses = OUTREACH_EMAIL_STATUSES;

  readonly form = new FormGroup({
    contactName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    company: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(150)] }),
    profileUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500), linkedinUrlValidator],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email, Validators.maxLength(200)],
    }),
    inviteStatus: new FormControl('Not Sent', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    inviteNote: new FormControl('', { nonNullable: true }),
    referralMessage: new FormControl('', { nonNullable: true }),
    inviteSentAt: new FormControl('', { nonNullable: true }),
    nextFollowUpAt: new FormControl('', { nonNullable: true }),
    emailSubject: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(200)],
    }),
    emailBody: new FormControl('', { nonNullable: true }),
    emailStatus: new FormControl('Draft', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const source = this.data.outreach;
    const prefill = this.data.prefill;

    this.form.patchValue({
      contactName: source?.contactName ?? prefill?.contactName ?? '',
      company: source?.company ?? prefill?.company ?? '',
      profileUrl: source?.profileUrl ?? prefill?.profileUrl ?? '',
      email: source?.email ?? prefill?.email ?? '',
      inviteStatus: source?.inviteStatus ?? prefill?.inviteStatus ?? 'Not Sent',
      inviteNote: source?.inviteNote ?? prefill?.inviteNote ?? '',
      referralMessage: source?.referralMessage ?? prefill?.referralMessage ?? '',
      inviteSentAt: this.toLocalInput(source?.inviteSentAt ?? prefill?.inviteSentAt),
      nextFollowUpAt: this.toLocalInput(source?.nextFollowUpAt ?? prefill?.nextFollowUpAt),
      emailSubject: source?.emailSubject ?? prefill?.emailSubject ?? '',
      emailBody: source?.emailBody ?? prefill?.emailBody ?? '',
      emailStatus: source?.emailStatus ?? prefill?.emailStatus ?? 'Draft',
      notes: source?.notes ?? prefill?.notes ?? '',
    });
  }

  hasError(field: keyof OutreachFormValue, error: string): boolean {
    const control = this.form.controls[field];
    return control.touched && control.hasError(error);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const source = this.data.outreach;

    this.dialogRef.close({
      connectionId: source?.connectionId ?? this.data.prefill?.connectionId ?? null,
      contactName: value.contactName.trim(),
      company: value.company.trim(),
      profileUrl: value.profileUrl.trim(),
      email: value.email.trim(),
      inviteStatus: value.inviteStatus,
      inviteNote: value.inviteNote,
      referralMessage: value.referralMessage,
      inviteSentAt: value.inviteSentAt || null,
      acceptedAt: source?.acceptedAt ?? null,
      lastContactedAt: source?.lastContactedAt ?? null,
      nextFollowUpAt: value.nextFollowUpAt || null,
      emailSubject: value.emailSubject,
      emailBody: value.emailBody,
      emailStatus: value.emailStatus,
      emailSentAt: source?.emailSentAt ?? null,
      notes: value.notes,
    } satisfies OutreachRequest);
  }

  cancel(): void {
    this.dialogRef.close();
  }

  private toLocalInput(value: string | null | undefined): string {
    return value ? value.slice(0, 16) : '';
  }
}
