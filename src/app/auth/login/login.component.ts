import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { LinkedInOAuthApiService } from '../../core/services/linkedin-oauth-api.service';
import { apiErrorMessage } from '../../core/utils/api-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly linkedIn = inject(LinkedInOAuthApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly returnUrl = this.resolveReturnUrl();

  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly passwordVisible = signal(false);
  readonly errorMessage = signal('');

  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    rememberMe: new FormControl(false, { nonNullable: true }),
  });

  hasError(control: 'email' | 'password', error: string): boolean {
    const field = this.form.controls[control];
    return (this.submitted() || field.touched) && field.hasError(error);
  }

  togglePassword(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.form.invalid) {
      return;
    }

    const { email, password, rememberMe } = this.form.getRawValue();
    this.submitting.set(true);

    this.auth.login(email, password, rememberMe).subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(
          apiErrorMessage(error, 'Unable to sign in right now. Please try again.'),
        );
      },
    });
  }

  signInWithLinkedIn(): void {
    this.linkedIn.startPublicSignIn();
  }

  private resolveReturnUrl(): string {
    const candidate = this.route.snapshot.queryParamMap.get('returnUrl') ?? '';
    return candidate.startsWith('/') && !candidate.startsWith('//')
      ? candidate
      : '/dashboard';
  }
}
