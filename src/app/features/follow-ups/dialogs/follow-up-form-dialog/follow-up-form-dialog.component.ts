import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { FollowUp, FollowUpPriority, FollowUpRequest } from '../../../../core/models/follow-up.model';
import { FOLLOW_UP_PRIORITIES } from '../../mocks/follow-ups.mock';

export interface FollowUpFormDialogData {
  mode: 'add' | 'edit';
  followUp?: FollowUp;
  initial?: Partial<FollowUpRequest>;
}

@Component({
  selector: 'app-follow-up-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './follow-up-form-dialog.component.html',
  styleUrl: './follow-up-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FollowUpFormDialogComponent {
  readonly data = inject<FollowUpFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<FollowUpFormDialogComponent>);

  readonly priorities = FOLLOW_UP_PRIORITIES;

  readonly form = new FormGroup({
    contactName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    company: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    relatedRequestId: new FormControl<number | null>(null),
    dueDate: new FormControl(todayInput(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    priority: new FormControl<FollowUpPriority>('Medium', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    notes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const source = this.data.followUp ?? this.data.initial;
    if (!source) {
      return;
    }

    this.form.patchValue({
      contactName: source.contactName ?? '',
      company: source.company ?? '',
      relatedRequestId: source.relatedRequestId ?? null,
      dueDate: toDateInput(source.dueDate) || todayInput(),
      priority: source.priority ?? 'Medium',
      message: source.message ?? '',
      notes: source.notes ?? '',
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
      relatedRequestId: value.relatedRequestId ?? undefined,
      dueDate: new Date(`${value.dueDate}T12:00:00`).toISOString(),
      priority: value.priority,
      message: value.message,
      notes: value.notes,
    } satisfies FollowUpRequest);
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
