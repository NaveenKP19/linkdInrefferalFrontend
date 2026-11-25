import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  MessageTemplate,
  MessageTemplateRequest,
  TemplateCategory,
} from '../../../../core/models/message-template.model';
import { TEMPLATE_CATEGORIES } from '../../mocks/message-templates.mock';

export interface TemplateFormDialogData {
  mode: 'add' | 'edit';
  template?: MessageTemplate;
}

@Component({
  selector: 'app-template-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './template-form-dialog.component.html',
  styleUrl: './template-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateFormDialogComponent {
  readonly data = inject<TemplateFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TemplateFormDialogComponent>);

  readonly categories: TemplateCategory[] = TEMPLATE_CATEGORIES;

  readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    category: new FormControl<TemplateCategory>('Referral Request', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    subject: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(150)],
    }),
    body: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(20)],
    }),
    variables: new FormControl('', { nonNullable: true }),
    isFavorite: new FormControl(false, { nonNullable: true }),
    tags: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const template = this.data.template;
    if (!template) {
      return;
    }

    this.form.patchValue({
      title: template.title,
      category: template.category,
      subject: template.subject,
      body: template.body,
      variables: template.variables.join(', '),
      isFavorite: template.isFavorite,
      tags: template.tags.join(', '),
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
      title: value.title,
      category: value.category,
      subject: value.subject,
      body: value.body,
      variables: value.variables
        .split(',')
        .map((variable) => variable.trim())
        .filter(Boolean),
      isFavorite: value.isFavorite,
      tags: value.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    } satisfies MessageTemplateRequest);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
