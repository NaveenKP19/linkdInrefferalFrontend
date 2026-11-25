import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { passwordMatchValidator } from '../../shared/validators/form.validators';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordComponent {
  readonly submitted = signal(false);
  readonly passwordVisible = signal(false);
  readonly message = signal('');

  readonly form = new FormGroup(
    {
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8)],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [passwordMatchValidator('newPassword', 'confirmPassword')] },
  );

  hasError(field: 'newPassword' | 'confirmPassword', error: string): boolean {
    const control = this.form.controls[field];
    return (this.submitted() || control.touched) && control.hasError(error);
  }

  get passwordMismatch(): boolean {
    return (
      (this.submitted() || this.form.controls.confirmPassword.touched) &&
      this.form.hasError('passwordMismatch')
    );
  }

  togglePassword(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid) {
      return;
    }

    this.message.set(
      'Password reset is unavailable until the backend exposes a reset endpoint.',
    );
  }
}
