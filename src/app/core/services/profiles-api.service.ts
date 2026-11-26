import { HttpClient } from '@angular/common/http';
import { Injectable, OnDestroy, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import { apiErrorMessage } from '../utils/api-error';
import { environment } from '../../../environments/environment';

export interface ProfessionalProfile {
  currentJobTitle: string;
  currentCompany: string;
  totalExperience: string;
  skills: string;
  preferredJobRole: string;
  preferredLocation: string;
  linkedinHeadline: string;
  linkedinAbout: string;
}

export interface ProfileFileInfo {
  id: number;
  kind: string;
  fileName: string;
  contentType: string;
  fileSize: number;
}

export type ProfileFileKind = 'avatar' | 'resume';

@Injectable({ providedIn: 'root' })
export class ProfilesApiService implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/v1/profiles/me`;
  private loaded = false;
  private loadInFlight = false;
  private loadVersion = 0;
  private avatarVersion = 0;

  readonly professional = signal<ProfessionalProfile | null>(null);
  readonly avatarFile = signal<ProfileFileInfo | null>(null);
  readonly resumeFile = signal<ProfileFileInfo | null>(null);
  readonly avatarUrl = signal<string | null>(null);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal('');

  ngOnDestroy(): void {
    this.revokeAvatarUrl();
  }

  ensureLoaded(): void {
    this.load();
  }

  load(force = false): void {
    if (this.loadInFlight && !force) {
      return;
    }

    if (this.loaded && !force) {
      return;
    }

    const version = ++this.loadVersion;
    this.loadInFlight = true;
    this.loading.set(true);
    this.errorMessage.set('');

    this.http
      .get<ProfessionalProfile>(this.url)
      .pipe(
        catchError((error: unknown) => {
          if (version === this.loadVersion) {
            this.errorMessage.set(
              apiErrorMessage(error, 'Unable to load your profile details.'),
            );
          }
          return of(null);
        }),
        finalize(() => {
          if (version !== this.loadVersion) {
            return;
          }
          this.loading.set(false);
          this.loadInFlight = false;
          this.loaded = true;
        }),
      )
      .subscribe((profile) => {
        if (version === this.loadVersion) {
          this.professional.set(profile);
        }
      });

    this.loadFileMetadata('avatar', version);
    this.loadFileMetadata('resume', version);
  }

  reset(): void {
    this.loadVersion++;
    this.avatarVersion++;
    this.professional.set(null);
    this.avatarFile.set(null);
    this.resumeFile.set(null);
    this.revokeAvatarUrl();
    this.loaded = false;
    this.loadInFlight = false;
    this.loading.set(false);
    this.saving.set(false);
    this.errorMessage.set('');
  }

  update(request: ProfessionalProfile, onSaved: () => void): void {
    this.saving.set(true);
    this.errorMessage.set('');

    this.http
      .patch<ProfessionalProfile>(this.url, request)
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to save your profile details.'));
          return of(null);
        }),
        finalize(() => this.saving.set(false)),
      )
      .subscribe((profile) => {
        if (profile) {
          this.professional.set(profile);
          onSaved();
        }
      });
  }

  uploadFile(kind: ProfileFileKind, file: File, onSaved: () => void): void {
    this.saving.set(true);
    this.errorMessage.set('');

    const body = new FormData();
    body.append('file', file, file.name);

    this.http
      .post<ProfileFileInfo>(`${this.url}/${kind}`, body)
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to upload the file.'));
          return of(null);
        }),
        finalize(() => this.saving.set(false)),
      )
      .subscribe((info) => {
        if (!info) {
          return;
        }

        if (kind === 'avatar') {
          this.avatarFile.set(info);
          this.refreshAvatarPreview();
        } else {
          this.resumeFile.set(info);
        }
        onSaved();
      });
  }

  viewFile(kind: ProfileFileKind): void {
    const info = kind === 'avatar' ? this.avatarFile() : this.resumeFile();
    if (!info) {
      this.errorMessage.set(`No ${kind} has been uploaded yet.`);
      return;
    }

    this.http
      .get(`${this.url}/${kind}/content`, { responseType: 'blob' })
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to open the file.'));
          return of(null);
        }),
      )
      .subscribe((blob) => {
        if (!blob) {
          return;
        }
        const objectUrl = URL.createObjectURL(blob);
        window.open(objectUrl, '_blank', 'noopener,noreferrer');
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      });
  }

  downloadFile(kind: ProfileFileKind): void {
    const info = kind === 'avatar' ? this.avatarFile() : this.resumeFile();
    if (!info) {
      this.errorMessage.set(`No ${kind} has been uploaded yet.`);
      return;
    }

    this.http
      .get(`${this.url}/${kind}/download`, { responseType: 'blob' })
      .pipe(
        catchError((error: unknown) => {
          this.errorMessage.set(apiErrorMessage(error, 'Unable to download the file.'));
          return of(null);
        }),
      )
      .subscribe((blob) => {
        if (!blob) {
          return;
        }
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = info.fileName;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
      });
  }

  private loadFileMetadata(kind: ProfileFileKind, version: number): void {
    this.http
      .get<ProfileFileInfo>(`${this.url}/${kind}`)
      .pipe(
        catchError(() => of(null)),
      )
      .subscribe((info) => {
        if (version !== this.loadVersion) {
          return;
        }

        if (kind === 'avatar') {
          this.avatarFile.set(info);
          if (info) {
            this.refreshAvatarPreview();
          }
        } else {
          this.resumeFile.set(info);
        }
      });
  }

  private refreshAvatarPreview(): void {
    const version = ++this.avatarVersion;
    this.revokeAvatarUrl();

    this.http
      .get(`${this.url}/avatar/content`, { responseType: 'blob' })
      .pipe(
        catchError(() => of(null)),
      )
      .subscribe((blob) => {
        if (version === this.avatarVersion) {
          this.avatarUrl.set(blob ? URL.createObjectURL(blob) : null);
        }
      });
  }

  private revokeAvatarUrl(): void {
    const current = this.avatarUrl();
    if (current) {
      URL.revokeObjectURL(current);
      this.avatarUrl.set(null);
    }
  }
}
