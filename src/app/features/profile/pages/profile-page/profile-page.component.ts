import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';

import {
  ProfessionalProfile,
  ProfilesApiService,
} from '../../../../core/services/profiles-api.service';
import { UserAccountRequest } from '../../../../core/models/user.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { linkedinUrlValidator } from '../../../../shared/validators/form.validators';
import { ProfileService } from '../../services/profile.service';

interface ProfileFormValue {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  location: string;
  currentJobTitle: string;
  currentCompany: string;
  totalExperience: string;
  skills: string;
  preferredJobRole: string;
  preferredLocation: string;
  linkedinProfileUrl: string;
  linkedinHeadline: string;
  linkedinAbout: string;
}

type ProfileField = keyof ProfileFormValue;

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTabsModule,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    UserAvatarComponent,
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePageComponent implements OnInit {
  readonly profile = inject(ProfileService);
  readonly profiles = inject(ProfilesApiService);

  readonly submitted = signal(false);
  readonly message = signal('');
  readonly errorMessage = signal('');

  readonly form = new FormGroup({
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
      validators: [Validators.required, Validators.pattern(/^[+]?[\d\s()-]{7,20}$/)],
    }),
    location: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    currentJobTitle: new FormControl('', { nonNullable: true }),
    currentCompany: new FormControl('', { nonNullable: true }),
    totalExperience: new FormControl('', { nonNullable: true }),
    skills: new FormControl('', { nonNullable: true }),
    preferredJobRole: new FormControl('', { nonNullable: true }),
    preferredLocation: new FormControl('', { nonNullable: true }),
    linkedinProfileUrl: new FormControl('', {
      nonNullable: true,
      validators: [linkedinUrlValidator],
    }),
    linkedinHeadline: new FormControl('', { nonNullable: true }),
    linkedinAbout: new FormControl('', { nonNullable: true }),
  });

  readonly displayName = computed(() => {
    const user = this.profile.selected();
    if (!user) {
      return 'Profile User';
    }
    return `${user.firstName} ${user.lastName}`.trim();
  });

  readonly experienceOptions = [
    '0-1 years',
    '1-3 years',
    '3-5 years',
    '5-8 years',
    '8+ years',
  ];

  constructor() {
    effect(() => {
      const user = this.profile.selected();
      if (user) {
        this.form.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          location: user.location,
          linkedinProfileUrl: user.linkedinProfileUrl,
        });
      }

      const professional = this.profiles.professional();
      if (professional) {
        this.form.patchValue({
          currentJobTitle: professional.currentJobTitle,
          currentCompany: professional.currentCompany,
          totalExperience: professional.totalExperience,
          skills: professional.skills,
          preferredJobRole: professional.preferredJobRole,
          preferredLocation: professional.preferredLocation,
          linkedinHeadline: professional.linkedinHeadline,
          linkedinAbout: professional.linkedinAbout,
        });
      }
    });
  }

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.profile.loadUsers();
    this.profiles.load();
  }

  hasError(field: ProfileField, error: string): boolean {
    const control = this.form.controls[field];
    return (this.submitted() || control.touched) && control.hasError(error);
  }

  resetForm(): void {
    const user = this.profile.selected();
    const professional = this.profiles.professional();
    if (!user) {
      return;
    }

    this.form.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      location: user.location,
      currentJobTitle: professional?.currentJobTitle ?? '',
      currentCompany: professional?.currentCompany ?? '',
      totalExperience: professional?.totalExperience ?? '',
      skills: professional?.skills ?? '',
      preferredJobRole: professional?.preferredJobRole ?? '',
      preferredLocation: professional?.preferredLocation ?? '',
      linkedinProfileUrl: user.linkedinProfileUrl,
      linkedinHeadline: professional?.linkedinHeadline ?? '',
      linkedinAbout: professional?.linkedinAbout ?? '',
    });
    this.submitted.set(false);
    this.message.set('');
    this.errorMessage.set('');
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.message.set('');
    this.errorMessage.set('');

    const user = this.profile.selected();
    if (this.form.invalid || !user) {
      return;
    }

    const value = this.form.getRawValue();
    const personalRequest: UserAccountRequest = {
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      phoneNumber: value.phoneNumber,
      location: value.location,
      linkedinProfileUrl: value.linkedinProfileUrl,
    };
    const professionalRequest: ProfessionalProfile = {
      currentJobTitle: value.currentJobTitle,
      currentCompany: value.currentCompany,
      totalExperience: value.totalExperience,
      skills: value.skills,
      preferredJobRole: value.preferredJobRole,
      preferredLocation: value.preferredLocation,
      linkedinHeadline: value.linkedinHeadline,
      linkedinAbout: value.linkedinAbout,
    };

    this.profile.update(user.id, personalRequest).subscribe({
      next: () => {
        this.profiles.update(professionalRequest, () => this.message.set('Profile saved.'));
      },
      error: () => {
        this.errorMessage.set('Unable to save your personal details. Please try again.');
      },
    });
  }

  onAvatarSelected(event: Event): void {
    const file = this.firstFile(event);
    if (!file) {
      return;
    }
    this.profiles.uploadFile('avatar', file, () => this.message.set('Profile photo uploaded.'));
  }

  onResumeSelected(event: Event): void {
    const file = this.firstFile(event);
    if (!file) {
      return;
    }
    this.profiles.uploadFile('resume', file, () => this.message.set('Resume uploaded.'));
  }

  viewResume(): void {
    this.profiles.viewFile('resume');
  }

  downloadResume(): void {
    this.profiles.downloadFile('resume');
  }

  private firstFile(event: Event): File | null {
    const input = event.target as HTMLInputElement;
    return input.files?.[0] ?? null;
  }
}
