import { DatePipe, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { MessageTemplate } from '../../../../core/models/message-template.model';
import { renderTemplate } from '../../utils/template-preview';

export interface TemplateViewDialogData {
  template: MessageTemplate;
}

@Component({
  selector: 'app-template-view-dialog',
  standalone: true,
  imports: [DatePipe, NgClass, MatDialogModule],
  templateUrl: './template-view-dialog.component.html',
  styleUrl: './template-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateViewDialogComponent {
  readonly data = inject<TemplateViewDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TemplateViewDialogComponent>);

  readonly copied = signal(false);

  get template(): MessageTemplate {
    return this.data.template;
  }

  get renderedSubject(): string {
    return renderTemplate(this.template.subject);
  }

  get renderedBody(): string {
    return renderTemplate(this.template.body);
  }

  async copyPreview(): Promise<void> {
    try {
      await navigator.clipboard.writeText(`${this.template.subject}\n\n${this.renderedBody}`);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {
      this.copied.set(false);
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}
