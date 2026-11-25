import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  ReferralRequest,
  ReferralRequestRequest,
  ReferralStatus,
} from '../../../../core/models/referral-request.model';
import { REFERRAL_STATUSES } from '../../mocks/referral-requests.mock';

export interface ReferralRequestFormDialogData {
  mode: 'add' | 'edit';
  request?: ReferralRequest;
  initial?: Partial<ReferralRequestRequest>;
}

@Component({
  selector: 'app-referral-request-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './referral-request-form-dialog.component.html',
  styleUrl: './referral-request-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferralRequestFormDialogComponent {
  readonly data = inject<ReferralRequestFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ReferralRequestFormDialogComponent>);

  readonly statuses: ReferralStatus[] = REFERRAL_STATUSES;

  readonly form = new FormGroup({
    contactName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    company: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    position: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    requestDate: new FormControl(todayInput(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    status: new FormControl<ReferralStatus>('Draft', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    followUpDate: new FormControl('', { nonNullable: true }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)],
    }),
    notes: new FormControl('', { nonNullable: true }),
    tags: new FormControl('', { nonNullable: true }),
    connectionId: new FormControl<number | null>(null),
    opportunityId: new FormControl<number | null>(null),
  });

  constructor() {
    const source = this.data.request ?? this.data.initial;
    if (!source) {
      return;
    }

    this.form.patchValue({
      contactName: source.contactName ?? '',
      company: source.company ?? '',
      position: source.position ?? '',
      requestDate: toDateInput(source.requestDate) || todayInput(),
      status: source.status ?? 'Draft',
      followUpDate: toDateInput(source.followUpDate),
      message: source.message ?? '',
      notes: source.notes ?? '',
      tags: source.tags?.join(', ') ?? '',
      connectionId: source.connectionId ?? null,
      opportunityId: source.opportunityId ?? null,
    });
  }

  hasError(field: string, error: string): boolean {
    const control = this.form.get(field);
    return control?.touched === true && control.hasError(error);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    this.dialogRef.close({
      contactName: value.contactName,
      company: value.company,
      position: value.position,
      requestDate: toIso(value.requestDate),
      status: value.status,
      followUpDate: value.followUpDate ? toIso(value.followUpDate) : undefined,
      message: value.message,
      notes: value.notes,
      tags: value.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      connectionId: value.connectionId ?? undefined,
      opportunityId: value.opportunityId ?? undefined,
    } satisfies ReferralRequestRequest);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}

function todayInput(): string {
  return new Date().toISOString().slice(0, 10);
}

function toDateInput(value: string | undefined): string {
  return value ? value.slice(0, 10) : '';
}

function toIso(value: string): string {
  return new Date(`${value}T12:00:00`).toISOString();
}
