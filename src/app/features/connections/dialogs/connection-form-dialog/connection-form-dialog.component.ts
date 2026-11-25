import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  Connection,
  ConnectionCategory,
  ConnectionRequest,
  ConnectionStrength,
} from '../../../../core/models/connection.model';
import { linkedinUrlValidator } from '../../../../shared/validators/form.validators';

export interface ConnectionFormDialogData {
  mode: 'add' | 'edit';
  connection?: Connection;
}

@Component({
  selector: 'app-connection-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './connection-form-dialog.component.html',
  styleUrl: './connection-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionFormDialogComponent {
  readonly data = inject<ConnectionFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConnectionFormDialogComponent>);

  readonly categories: ConnectionCategory[] = [
    'Employee',
    'Recruiter',
    'Hiring Manager',
    'Alumni',
    'Friend',
    'Other',
  ];

  readonly strengths: ConnectionStrength[] = ['Strong', 'Moderate', 'Weak'];

  readonly form = new FormGroup({
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(50)],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(50)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    company: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    jobTitle: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    location: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    linkedinProfileUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, linkedinUrlValidator],
    }),
    category: new FormControl<ConnectionCategory>('Employee', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    strength: new FormControl<ConnectionStrength>('Moderate', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    tags: new FormControl('', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const connection = this.data.connection;
    if (!connection) {
      return;
    }

    this.form.patchValue({
      firstName: connection.firstName,
      lastName: connection.lastName,
      email: connection.email,
      company: connection.company,
      jobTitle: connection.jobTitle,
      location: connection.location,
      linkedinProfileUrl: connection.linkedinProfileUrl,
      category: connection.category,
      strength: connection.strength,
      tags: connection.tags.join(', '),
      notes: connection.notes,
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
      ...value,
      tags: value.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    } satisfies ConnectionRequest);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
