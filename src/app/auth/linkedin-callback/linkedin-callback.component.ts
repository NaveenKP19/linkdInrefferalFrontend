import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthResponse } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { LinkedInOAuthApiService } from '../../core/services/linkedin-oauth-api.service';
import { apiErrorMessage } from '../../core/utils/api-error';

type CallbackMode = 'loading' | 'email' | 'error';

@Component({
  selector: 'app-linkedin-callback',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './linkedin-callback.component.html',
  styleUrl: './linkedin-callback.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkedInCallbackComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly linkedIn = inject(LinkedInOAuthApiService);

  private registrationCode = '';

  readonly mode = signal<CallbackMode>('loading');
  readonly message = signal('Finishing LinkedIn sign-in...');
  readonly submitting = signal(false);
  readonly submitted = signal(false);

  readonly emailForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const error = params.get('error');
    const code = params.get('code');
    const emailRequired = params.get('email_required') === 'true';

    console.log('[LinkedInCallback] route state', {
      url: this.router.url,
      error,
      hasCode: Boolean(code),
      emailRequired,
    });

    if (error) {
      console.error('[LinkedInCallback] error redirect', error);
      this.fail(describeError(error));
      return;
    }

    if (!code) {
      console.error('[LinkedInCallback] missing authorization code');
      this.fail('LinkedIn did not return a valid authorization code.');
      return;
    }

    if (emailRequired) {
      this.registrationCode = code;
      this.mode.set('email');
      this.message.set('Choose the email address to use for your ReferLink account.');
      return;
    }

    console.error('[LinkedInCallback] unexpected code without email_required');
    this.fail('LinkedIn sign-in could not be completed.');
  }

  hasEmailError(error: string): boolean {
    const control = this.emailForm.controls.email;
    return (this.submitted() || control.touched) && control.hasError(error);
  }

  onSubmitEmail(): void {
    this.submitted.set(true);
    if (this.emailForm.invalid) {
      return;
    }

    this.submitting.set(true);
    this.message.set('');
    const email = this.emailForm.getRawValue().email.trim();

    this.linkedIn.completeRegistration(this.registrationCode, email).subscribe({
      next: (response) => this.applySession(response),
      error: (error: unknown) => {
        this.submitting.set(false);
        this.fail(apiErrorMessage(error, 'Unable to finish registration with LinkedIn.'));
      },
    });
  }

  private applySession(response: AuthResponse): void {
    this.auth.saveSession(response, false);
    this.submitting.set(false);
    this.router.navigateByUrl('/dashboard');
  }

  private fail(message: string): void {
    console.error('[LinkedInCallback] failure', message);
    this.mode.set('error');
    this.message.set(message);
  }
}

function describeError(error: string): string {
  const messages: Record<string, string> = {
    access_denied: 'LinkedIn sign-in was cancelled.',
    account_conflict:
      'This LinkedIn account is linked to a different ReferLink account. Sign in first, then connect LinkedIn from Settings.',
    invalid_callback: 'LinkedIn returned an invalid response.',
    linkedin_error: 'LinkedIn sign-in failed. Please try again.',
  };

  return messages[error] ?? `LinkedIn sign-in failed: ${error}`;
}
