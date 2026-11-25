import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import { AuthRefreshClient } from '../services/auth-refresh-client.service';
import { TokenStorageService } from '../services/token-storage.service';

const AUTH_PATH = '/api/v1/auth/';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const storage = inject(TokenStorageService);
  const refreshClient = inject(AuthRefreshClient);
  const accessToken = storage.accessToken();

  if (!accessToken || request.url.includes(AUTH_PATH)) {
    return next(request);
  }

  return next(withToken(request, accessToken)).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || request.url.includes(AUTH_PATH)) {
        return throwError(() => error);
      }

      const refreshToken = storage.refreshToken();
      if (!refreshToken) {
        storage.clearSession();
        return throwError(() => error);
      }

      return refreshClient.refresh({ refreshToken }).pipe(
        catchError((refreshError: unknown) => {
          storage.clearSession();
          return throwError(() => refreshError);
        }),
        switchMap((response) => {
          storage.updateTokens(response);
          const refreshedToken = storage.accessToken();
          if (!refreshedToken) {
            return throwError(() => error);
          }

          return next(withToken(request, refreshedToken)).pipe(
            catchError((retryError: HttpErrorResponse) => {
              if (retryError.status === 401) {
                storage.clearSession();
              }
              return throwError(() => retryError);
            }),
          );
        }),
      );
    }),
  );
};

function withToken<T>(request: HttpRequest<T>, token: string): HttpRequest<T> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
