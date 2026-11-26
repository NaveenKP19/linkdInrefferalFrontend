import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { CurrentUserService } from '../services/current-user.service';
import { LinkedInOAuthApiService } from '../services/linkedin-oauth-api.service';

export const linkedInCallbackGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const currentUser = inject(CurrentUserService);
  const linkedIn = inject(LinkedInOAuthApiService);
  const router = inject(Router);

  const params = route.queryParamMap;
  const error = params.get('error');
  const code = params.get('code');
  const emailRequired = params.get('email_required') === 'true';

  console.log('[LinkedInCallbackGuard] route state', {
    url: router.url,
    error,
    hasCode: Boolean(code),
    emailRequired,
  });

  if (error || emailRequired || !code) {
    console.log('[LinkedInCallbackGuard] deferring to callback component');
    return true;
  }

  console.log('[LinkedInCallbackGuard] exchanging code');
  return linkedIn.exchange(code).pipe(
    switchMap((response) => {
      auth.saveSession(response, false);
      console.log('[LinkedInCallbackGuard] exchange succeeded, loading user and status');

      return forkJoin({
        user: auth.loadCurrentUser().pipe(catchError(() => of(null))),
        status: linkedIn.status().pipe(catchError(() => of(null))),
      }).pipe(
        tap(({ status }) => {
          if (status) {
            currentUser.setLinkedInStatus(status);
          }
        }),
        map(() => router.createUrlTree(['/dashboard'])),
      );
    }),
    catchError((exchangeError: unknown) => {
      const httpError = exchangeError instanceof HttpErrorResponse ? exchangeError : null;
      console.error(
        '[LinkedInCallbackGuard] exchange failed',
        httpError
          ? { status: httpError.status, message: httpError.error?.message ?? httpError.message }
          : exchangeError,
      );
      return of(router.createUrlTree(['/linkedin/callback'], { queryParams: { error: 'linkedin_error' } }));
    }),
  );
};
