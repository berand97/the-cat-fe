import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { formatDate } from '../../../shared/utils/common.utils';
import { AuthService, ToastService } from '../../../core';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    ButtonComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="max-w-3xl mx-auto space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">Profile</h1>
        <p class="mt-2 text-gray-600">Manage your account information</p>
      </div>

      <!-- Loading State -->
      @if (isLoadingProfile()) {
        <div class="flex justify-center py-12">
          <app-loading-spinner size="lg" message="Loading profile..."></app-loading-spinner>
        </div>
      }

      <!-- Profile Information -->
      @if (authService.user() && !isLoadingProfile()) {
        <app-card [title]="'Welcome, ' + getUserDisplayName()">
          <div class="space-y-6">
            <!-- Avatar Section -->
            <div class="flex items-center space-x-6">
              <div class="flex-shrink-0">
                @if (authService.user()!.avatar) {
                  <img 
                    class="h-20 w-20 rounded-full object-cover"
                    [src]="authService.user()!.avatar" 
                    [alt]="getUserDisplayName()"
                  />
                } @else {
                  <div class="h-20 w-20 rounded-full bg-gray-300 flex items-center justify-center">
                    <svg class="h-10 w-10 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
                    </svg>
                  </div>
                }
              </div>
              <div class="flex-1">
                <h3 class="text-lg font-medium text-gray-900">{{ getUserDisplayName() }}</h3>
                <p class="text-gray-600">{{ authService.user()!.email }}</p>
                <p class="text-sm text-gray-500">
                  Account Status: {{ authService.user()!.isActive ? 'Active' : 'Inactive' }}
                </p>
              </div>
            </div>

            <!-- Account Details -->
            <div class="border-t border-gray-200 pt-6">
              <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt class="text-sm font-medium text-gray-500">First name</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authService.user()!.firstName }}</dd>
                </div>
                
                <div>
                  <dt class="text-sm font-medium text-gray-500">Last name</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authService.user()!.lastName }}</dd>
                </div>
                
                <div>
                  <dt class="text-sm font-medium text-gray-500">Email address</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authService.user()!.email }}</dd>
                </div>
                
                <div>
                  <dt class="text-sm font-medium text-gray-500">Account status</dt>
                  <dd class="mt-1 text-sm">
                    <span [class]="authService.user()!.isActive ? 'text-green-600' : 'text-red-600'">
                      {{ authService.user()!.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </dd>
                </div>

                @if (authService.user()!.favoriteBreeds && authService.user()!.favoriteBreeds.length > 0) {
                  <div class="sm:col-span-2">
                    <dt class="text-sm font-medium text-gray-500">Favorite breeds</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      <div class="flex flex-wrap gap-2">
                        @for (breed of authService.user()!.favoriteBreeds; track breed) {
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {{ breed }}
                          </span>
                        }
                      </div>
                    </dd>
                  </div>
                }
              </dl>
            </div>
          </div>
        </app-card>
      }
      <app-card title="Account Actions">
        <div class="space-y-4">
          
          <div class="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div>
              <h4 class="text-sm font-medium text-red-900">Sign Out</h4>
              <p class="text-sm text-red-600">Sign out of your account on this device</p>
            </div>
            <app-button variant="danger" (clicked)="signOut()">
              Sign Out
            </app-button>
          </div>
        </div>
      </app-card>
    </div>
  `,
  styles: []
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  randomNumber = signal(Math.floor(Math.random() * 50) + 1);
  isLoadingProfile = signal(false);

  ngOnInit(): void {
    this.loadUserProfile();
  }

  async loadUserProfile(): Promise<void> {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.isLoadingProfile.set(true);
    try {
      await this.authService.getProfile();
    } catch (error) {
      this.toastService.error('Failed to load profile information');
    } finally {
      this.isLoadingProfile.set(false);
    }
  }

  getUserDisplayName(): string {
    const user = this.authService.user();
    if (!user) return '';
    
    return user.fullName || `${user.firstName} ${user.lastName}`.trim() || user.name || '';
  }

  formatDate(date: Date): string {
    return formatDate(date);
  }

  editProfile(): void {
    this.toastService.info('Edit profile feature coming soon!');
  }

  changePassword(): void {
    this.toastService.info('Change password feature coming soon!');
  }

  signOut(): void {
    this.authService.logout();
    this.toastService.success('You have been signed out successfully');
    this.router.navigate(['/auth/login']);
  }
}