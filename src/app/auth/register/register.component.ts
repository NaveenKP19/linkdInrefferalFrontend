import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { RegisterRequest } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { LinkedInOAuthApiService } from '../../core/services/linkedin-oauth-api.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { passwordMatchValidator } from '../../shared/validators/form.validators';

type RegisterField =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phoneNumber'
  | 'password'
  | 'confirmPassword';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly linkedIn = inject(LinkedInOAuthApiService);
  private readonly router = inject(Router);

  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly passwordVisible = signal(false);
  readonly successMessage = signal('');
  readonly errorMessage = signal('');

  readonly form = new FormGroup(
    {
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
      phoneNumber: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.pattern(/^[+]?[\d\s()-]{7,20}$/),
        ],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8)],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [passwordMatchValidator('password', 'confirmPassword')] },
  );

  hasError(field: RegisterField, error: string): boolean {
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

  signInWithLinkedIn(): void {
    this.linkedIn.startPublicSignIn();
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.form.invalid) {
      return;
    }

    const { confirmPassword: _confirmPassword, ...values } = this.form.getRawValue();
    void _confirmPassword;

    const request: RegisterRequest = {
      ...values,
      location: '',
      linkedinProfileUrl: '',
    };

    this.submitting.set(true);
    this.auth.register(request).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMessage.set('Account created successfully.');
        this.router.navigateByUrl('/dashboard');
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(
          apiErrorMessage(error, 'Unable to create the account right now. Please try again.'),
        );
      },
    });
  }
}
