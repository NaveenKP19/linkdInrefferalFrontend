import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { BreadcrumbItem } from '../../../../core/models/navigation.model';
import { UserAccount, UserAccountRequest } from '../../../../core/models/user.model';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { UsersApiService } from '../../services/users-api.service';

interface UserFormState {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  location: string;
  linkedinProfileUrl: string;
}

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersPageComponent {
  private readonly api = inject(UsersApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', route: '/dashboard' },
    { label: 'User Accounts' },
  ];

  users: UserAccount[] = [];
  selectedUser: UserAccount | null = null;
  editingId: number | null = null;
  loading = false;
  message = '';
  errorMessage = '';

  form: UserFormState = this.emptyForm();

  loadUsers(): void {
    this.loading = true;
    this.message = '';
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.api.getAll().subscribe({
      next: (response) => {
        this.users = response;
        this.loading = false;
        this.message = 'Users loaded successfully.';
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.handleError(error);
        this.cdr.markForCheck();
      },
    });
  }

  saveUser(): void {
    this.message = '';
    this.errorMessage = '';

    if (!this.form.firstName || !this.form.lastName || !this.form.email) {
      this.errorMessage = 'First name, last name and email are required.';
      this.cdr.markForCheck();
      return;
    }

    if (this.editingId === null) {
      const request: UserAccountRequest = {
        firstName: this.form.firstName,
        lastName: this.form.lastName,
        email: this.form.email,
        password: this.form.password,
        phoneNumber: this.form.phoneNumber,
        location: this.form.location,
        linkedinProfileUrl: this.form.linkedinProfileUrl,
      };

      this.api.create(request).subscribe({
        next: () => {
          this.message = 'User account created successfully.';
          this.resetForm();
          this.loadUsers();
        },
        error: (error: HttpErrorResponse) => this.handleError(error),
      });
      return;
    }

    const request: UserAccountRequest = {
      firstName: this.form.firstName,
      lastName: this.form.lastName,
      email: this.form.email,
      phoneNumber: this.form.phoneNumber,
      location: this.form.location,
      linkedinProfileUrl: this.form.linkedinProfileUrl,
    };

    this.api.update(this.editingId, request).subscribe({
      next: () => {
        this.message = 'User account updated successfully.';
        this.resetForm();
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => this.handleError(error),
    });
  }

  viewUser(id: number): void {
    this.api.getById(id).subscribe({
      next: (response) => {
        this.selectedUser = response;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => this.handleError(error),
    });
  }

  editUser(user: UserAccount): void {
    this.editingId = user.id;
    this.form = {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: '',
      phoneNumber: user.phoneNumber,
      location: user.location,
      linkedinProfileUrl: user.linkedinProfileUrl,
    };
    this.selectedUser = null;
    this.cdr.markForCheck();
  }

  deleteUser(id: number): void {
    if (!confirm('Are you sure you want to deactivate this account?')) {
      return;
    }

    this.api.deactivate(id).subscribe({
      next: () => {
        this.message = 'User account deactivated successfully.';
        this.selectedUser = null;
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => this.handleError(error),
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.cdr.markForCheck();
  }

  closeDetails(): void {
    this.selectedUser = null;
    this.cdr.markForCheck();
  }

  private emptyForm(): UserFormState {
    return {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phoneNumber: '',
      location: '',
      linkedinProfileUrl: '',
    };
  }

  private handleError(error: HttpErrorResponse): void {
    const body = error.error as { message?: string; detail?: string } | null;
    this.errorMessage =
      body?.message ||
      body?.detail ||
      error.message ||
      'Something went wrong while communicating with the backend.';
    this.cdr.markForCheck();
  }
}
