import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  EmploymentType,
  Opportunity,
  OpportunityRequest,
  OpportunityStatus,
  WorkMode,
} from '../../../../core/models/opportunity.model';
import { httpUrlValidator } from '../../../../shared/validators/form.validators';

export interface OpportunityFormDialogData {
  mode: 'add' | 'edit';
  opportunity?: Opportunity;
}

@Component({
  selector: 'app-opportunity-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './opportunity-form-dialog.component.html',
  styleUrl: './opportunity-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OpportunityFormDialogComponent {
  readonly data = inject<OpportunityFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<OpportunityFormDialogComponent>);

  readonly statuses: OpportunityStatus[] = ['New', 'Shortlisted', 'In Progress', 'Archived'];
  readonly employmentTypes: EmploymentType[] = [
    'Full-time',
    'Part-time',
    'Contract',
    'Internship',
  ];
  readonly workModes: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];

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
    employmentType: new FormControl<EmploymentType>('Full-time', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    workMode: new FormControl<WorkMode>('Remote', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    salaryRange: new FormControl('', { nonNullable: true }),
    status: new FormControl<OpportunityStatus>('New', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    matchScore: new FormControl(70, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(100)],
    }),
    contactName: new FormControl('', { nonNullable: true }),
    postingUrl: new FormControl('', {
      nonNullable: true,
      validators: [httpUrlValidator],
    }),
    tags: new FormControl('', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const opportunity = this.data.opportunity;
    if (!opportunity) {
      return;
    }

    this.form.patchValue({
      company: opportunity.company,
      role: opportunity.role,
      location: opportunity.location,
      employmentType: opportunity.employmentType,
      workMode: opportunity.workMode,
      salaryRange: opportunity.salaryRange,
      status: opportunity.status,
      matchScore: opportunity.matchScore,
      contactName: opportunity.contactName,
      postingUrl: opportunity.postingUrl,
      tags: opportunity.tags.join(', '),
      notes: opportunity.notes,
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
    } satisfies OpportunityRequest);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
