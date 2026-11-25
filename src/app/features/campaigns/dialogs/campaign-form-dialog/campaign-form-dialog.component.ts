import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  Campaign,
  CampaignChannel,
  CampaignRequest,
  CampaignStatus,
} from '../../../../core/models/campaign.model';
import { CAMPAIGN_STATUSES } from '../../mocks/campaigns.mock';

export interface CampaignFormDialogData {
  mode: 'add' | 'edit';
  campaign?: Campaign;
}

@Component({
  selector: 'app-campaign-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './campaign-form-dialog.component.html',
  styleUrl: './campaign-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignFormDialogComponent {
  readonly data = inject<CampaignFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<CampaignFormDialogComponent>);

  readonly statuses: CampaignStatus[] = CAMPAIGN_STATUSES;
  readonly channels: CampaignChannel[] = [
    'LinkedIn Message',
    'Email',
    'InMail',
    'Manual',
  ];

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(300)],
    }),
    status: new FormControl<CampaignStatus>('Draft', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    channel: new FormControl<CampaignChannel>('LinkedIn Message', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    audience: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    templateId: new FormControl<number | null>(null),
    scheduledDate: new FormControl('', { nonNullable: true }),
    startDate: new FormControl('', { nonNullable: true }),
    completedDate: new FormControl('', { nonNullable: true }),
    sentCount: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    responseCount: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    tags: new FormControl('', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const campaign = this.data.campaign;
    if (!campaign) {
      return;
    }

    this.form.patchValue({
      name: campaign.name,
      description: campaign.description,
      status: campaign.status,
      channel: campaign.channel,
      audience: campaign.audience,
      templateId: campaign.templateId ?? null,
      scheduledDate: toDateInput(campaign.scheduledDate),
      startDate: toDateInput(campaign.startDate),
      completedDate: toDateInput(campaign.completedDate),
      sentCount: campaign.sentCount,
      responseCount: campaign.responseCount,
      tags: campaign.tags.join(', '),
      notes: campaign.notes,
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
      name: value.name,
      description: value.description,
      status: value.status,
      channel: value.channel,
      audience: value.audience,
      templateId: value.templateId ?? undefined,
      scheduledDate: optionalIso(value.scheduledDate),
      startDate: optionalIso(value.startDate),
      completedDate: optionalIso(value.completedDate),
      sentCount: value.sentCount,
      responseCount: value.responseCount,
      tags: value.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      notes: value.notes,
    } satisfies CampaignRequest);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}

function toDateInput(value: string | undefined): string {
  return value ? value.slice(0, 10) : '';
}

function optionalIso(value: string): string | undefined {
  return value ? new Date(`${value}T12:00:00`).toISOString() : undefined;
}
