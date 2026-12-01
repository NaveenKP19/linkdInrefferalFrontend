import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { apiErrorMessage } from '../../core/utils/api-error';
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
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly passwordVisible = signal(false);
  readonly success = signal(false);
  readonly errorMessage = signal('');
  readonly resetToken = signal('');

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

  constructor() {
    this.resetToken.set(this.route.snapshot.queryParamMap.get('token') ?? '');
  }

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
    this.errorMessage.set('');

    if (!this.resetToken()) {
      this.errorMessage.set('This password reset link is missing a token. Request a new link.');
      return;
    }

    if (this.form.invalid) {
      return;
    }

    this.submitting.set(true);
    this.auth.resetPassword(this.resetToken(), this.form.getRawValue().newPassword).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
        this.form.reset();
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(
          apiErrorMessage(error, 'Unable to reset your password. Request a new link.'),
        );
      },
    });
  }
}
