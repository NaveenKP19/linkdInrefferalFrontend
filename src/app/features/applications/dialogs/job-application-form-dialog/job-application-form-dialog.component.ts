import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  ApplicationStatus,
  JobApplication,
  JobApplicationRequest,
} from '../../../../core/models/job-application.model';
import { httpUrlValidator } from '../../../../shared/validators/form.validators';
import { APPLICATION_STATUSES } from '../../mocks/job-applications.mock';

export interface JobApplicationFormDialogData {
  mode: 'add' | 'edit';
  application?: JobApplication;
  initial?: Partial<JobApplicationRequest>;
}

@Component({
  selector: 'app-job-application-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './job-application-form-dialog.component.html',
  styleUrl: './job-application-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobApplicationFormDialogComponent {
  readonly data = inject<JobApplicationFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<JobApplicationFormDialogComponent>);

  readonly statuses: ApplicationStatus[] = APPLICATION_STATUSES;

  readonly form = new FormGroup({
    company: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    role: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    location: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    status: new FormControl<ApplicationStatus>('Applied', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    appliedDate: new FormControl(todayInput(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    referralRequestId: new FormControl<number | null>(null),
    salaryRange: new FormControl('', { nonNullable: true }),
    postingUrl: new FormControl('', {
      nonNullable: true,
      validators: [httpUrlValidator],
    }),
    notes: new FormControl('', { nonNullable: true }),
    tags: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const source = this.data.application ?? this.data.initial;
    if (!source) {
      return;
    }

    this.form.patchValue({
      company: source.company ?? '',
      role: source.role ?? '',
      location: source.location ?? '',
      status: source.status ?? 'Applied',
      appliedDate: toDateInput(source.appliedDate) || todayInput(),
      referralRequestId: source.referralRequestId ?? null,
      salaryRange: source.salaryRange ?? '',
      postingUrl: source.postingUrl ?? '',
      notes: source.notes ?? '',
      tags: source.tags?.join(', ') ?? '',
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
      company: value.company,
      role: value.role,
      location: value.location,
      status: value.status,
      appliedDate: new Date(`${value.appliedDate}T12:00:00`).toISOString(),
      referralRequestId: value.referralRequestId ?? undefined,
      salaryRange: value.salaryRange,
      postingUrl: value.postingUrl,
      notes: value.notes,
      tags: value.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    } satisfies JobApplicationRequest);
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
