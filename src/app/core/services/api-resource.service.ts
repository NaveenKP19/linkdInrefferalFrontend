import { HttpClient } from '@angular/common/http';
import { inject, signal } from '@angular/core';
import { catchError, finalize, Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { apiErrorMessage } from '../utils/api-error';

export interface ApiResource {
  id: number;
}

export abstract class ApiResourceService<T extends ApiResource, TRequest> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly path: string;

  protected readonly items = signal<T[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  protected get url(): string {
    return `${environment.apiBaseUrl}/api/v1/${this.path}`;
  }

  load(): void {
    this.run(this.http.get<T[]>(this.url), (items) => this.items.set(items));
  }

  get(id: number): T | undefined {
    return this.items().find((item) => item.id === id);
  }

  add(request: TRequest): void {
    this.run(this.http.post<T>(this.url, request), (item) => {
      this.items.update((list) => [item, ...list]);
    });
  }

  update(id: number, request: TRequest): void {
    this.run(this.http.put<T>(`${this.url}/${id}`, request), (item) => this.replace(item));
  }

  remove(id: number): void {
    this.run(this.http.delete<void>(`${this.url}/${id}`), () => {
      this.items.update((list) => list.filter((item) => item.id !== id));
    });
  }

  protected patch(observable: Observable<T>): void {
    this.run(observable, (item) => this.replace(item));
  }

  protected replace(item: T): void {
    this.items.update((list) => list.map((current) => (current.id === item.id ? item : current)));
  }

  protected run<R>(observable: Observable<R>, onSuccess: (value: R) => void): void {
    this.loading.set(true);
    this.errorMessage.set('');

    observable
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to complete the request.'));
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((value) => {
        if (value !== null) {
          onSuccess(value);
        }
      });
  }
}
