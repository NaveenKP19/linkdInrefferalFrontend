import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/guards/auth.guard';
import { linkedInCallbackGuard } from './core/guards/linkedin-callback.guard';
import { AuthLayoutComponent } from './core/layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';
import { NotFoundComponent } from './core/pages/not-found/not-found.component';

const loadLinkedInCallback = () =>
  import('./auth/linkedin-callback/linkedin-callback.component').then(
    (module) => module.LinkedInCallbackComponent,
  );

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'linkedin/callback',
    loadComponent: loadLinkedInCallback,
    canActivate: [linkedInCallbackGuard],
    data: { title: 'LinkedIn sign-in' },
  },
  {
    path: 'auth/linkedin/callback',
    loadComponent: loadLinkedInCallback,
    canActivate: [linkedInCallbackGuard],
    data: { title: 'LinkedIn sign-in' },
  },

  {
    path: 'login',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./auth/login/login.component').then((module) => module.LoginComponent),
        data: { title: 'Sign in' },
      },
    ],
  },
  {
    path: 'register',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./auth/register/register.component').then(
            (module) => module.RegisterComponent,
          ),
        data: { title: 'Create account' },
      },
    ],
  },
  {
    path: 'forgot-password',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./auth/forgot-password/forgot-password.component').then(
            (module) => module.ForgotPasswordComponent,
          ),
        data: { title: 'Forgot password' },
      },
    ],
  },
  {
    path: 'reset-password',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./auth/reset-password/reset-password.component').then(
            (module) => module.ResetPasswordComponent,
          ),
        data: { title: 'Reset password' },
      },
    ],
  },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard-page/dashboard-page.component').then(
            (module) => module.DashboardPageComponent,
          ),
        data: { title: 'Dashboard' },
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/pages/profile-page/profile-page.component').then(
            (module) => module.ProfilePageComponent,
          ),
        data: { title: 'My Profile' },
      },
      {
        path: 'connections',
        loadComponent: () =>
          import('./features/connections/pages/connections-page/connections-page.component').then(
            (module) => module.ConnectionsPageComponent,
          ),
        data: { title: 'LinkedIn Connections' },
      },
      {
        path: 'outreach',
        loadComponent: () =>
          import('./features/outreach/pages/outreach-page/outreach-page.component').then(
            (module) => module.OutreachPageComponent,
          ),
        data: { title: 'LinkedIn Outreach' },
      },
      {
        path: 'opportunities',
        loadComponent: () =>
          import('./features/opportunities/pages/opportunities-page/opportunities-page.component').then(
            (module) => module.OpportunitiesPageComponent,
          ),
        data: { title: 'Referral Opportunities' },
      },
      {
        path: 'referrals',
        loadComponent: () =>
          import('./features/referrals/pages/referrals-page/referrals-page.component').then(
            (module) => module.ReferralsPageComponent,
          ),
        data: { title: 'Referral Requests' },
      },
      {
        path: 'applications',
        loadComponent: () =>
          import('./features/applications/pages/applications-page/applications-page.component').then(
            (module) => module.ApplicationsPageComponent,
          ),
        data: { title: 'Job Applications' },
      },
      {
        path: 'campaigns',
        loadComponent: () =>
          import('./features/campaigns/pages/campaigns-page/campaigns-page.component').then(
            (module) => module.CampaignsPageComponent,
          ),
        data: { title: 'Outreach Campaigns' },
      },
      {
        path: 'templates',
        loadComponent: () =>
          import('./features/templates/pages/templates-page/templates-page.component').then(
            (module) => module.TemplatesPageComponent,
          ),
        data: { title: 'Message Templates' },
      },
      {
        path: 'follow-ups',
        loadComponent: () =>
          import('./features/follow-ups/pages/follow-ups-page/follow-ups-page.component').then(
            (module) => module.FollowUpsPageComponent,
          ),
        data: { title: 'Follow-ups' },
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/pages/notifications-page/notifications-page.component').then(
            (module) => module.NotificationsPageComponent,
          ),
        data: { title: 'Notifications' },
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./features/analytics/pages/analytics-page/analytics-page.component').then(
            (module) => module.AnalyticsPageComponent,
          ),
        data: { title: 'Analytics' },
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/pages/settings-page/settings-page.component').then(
            (module) => module.SettingsPageComponent,
          ),
        data: { title: 'Settings' },
      },
      {
        path: 'help',
        loadComponent: () =>
          import('./features/help/pages/help-page/help-page.component').then(
            (module) => module.HelpPageComponent,
          ),
        data: { title: 'Help & Support' },
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/pages/users-page/users-page.component').then(
            (module) => module.UsersPageComponent,
          ),
        data: { title: 'User Accounts' },
      },
    ],
  },

  { path: '**', component: NotFoundComponent },
];
