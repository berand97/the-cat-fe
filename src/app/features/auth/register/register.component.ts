import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';
import { isValidEmail, validatePassword } from '../../../shared/utils/validation.utils';
import { AuthService, ToastService } from '../../../core';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    CardComponent,
    ButtonComponent,
    InputComponent
  ],
  template: `
    <div class="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div class="text-center">
          <h2 class="mt-6 text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p class="mt-2 text-sm text-gray-600">
            Or
            <a routerLink="/auth/login" class="font-medium text-blue-600 hover:text-blue-500">
              sign in to your existing account
            </a>
          </p>
        </div>

        <app-card [padding]="true" [shadow]="true">
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <app-input
                  id="firstName"
                  type="text"
                  label="First name"
                  placeholder="Enter your first name"
                  [required]="true"
                  [error]="getFieldError('firstName')"
                  formControlName="firstName"
                ></app-input>
              </div>
              
              <div>
                <app-input
                  id="lastName"
                  type="text"
                  label="Last name"
                  placeholder="Enter your last name"
                  [required]="true"
                  [error]="getFieldError('lastName')"
                  formControlName="lastName"
                ></app-input>
              </div>
            </div>

            <div>
              <app-input
                id="email"
                type="email"
                label="Email address"
                placeholder="Enter your email"
                [required]="true"
                [error]="getFieldError('email')"
                formControlName="email"
              ></app-input>
            </div>

            <div>
              <app-input
                id="password"
                type="password"
                label="Password"
                placeholder="Create a password"
                [required]="true"
                [error]="getFieldError('password')"
                helpText="Password must be at least 8 characters with uppercase, lowercase, and number"
                formControlName="password"
              ></app-input>
            </div>

            <div>
              <app-input
                id="confirmPassword"
                type="password"
                label="Confirm password"
                placeholder="Confirm your password"
                [required]="true"
                [error]="getFieldError('confirmPassword')"
                formControlName="confirmPassword"
              ></app-input>
            </div>

            <div class="flex items-center">
              <input
                id="acceptTerms"
                name="acceptTerms"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                formControlName="acceptTerms"
              >
              <label for="acceptTerms" class="ml-2 block text-sm text-gray-900">
                I agree to the
                <a href="#" class="text-blue-600 hover:text-blue-500">Terms and Conditions</a>
                and
                <a href="#" class="text-blue-600 hover:text-blue-500">Privacy Policy</a>
              </label>
            </div>

            <div>
              <app-button
                type="submit"
                variant="primary"
                size="lg"
                [fullWidth]="true"
                [disabled]="!registerForm.valid"
                [loading]="authService.isLoading()"
                (clicked)="onSubmit()"
              >
                Create account
              </app-button>
            </div>
          </form>
        </app-card>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  authService = inject(AuthService);
  private toastService = inject(ToastService);

  registerForm: FormGroup;

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, this.emailValidator]],
      password: ['', [Validators.required, this.passwordValidator]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });
  }

  private emailValidator(control: any) {
    const email = control.value;
    if (!email) return null;
    
    return isValidEmail(email) ? null : { invalidEmail: true };
  }

  private passwordValidator(control: any) {
    const password = control.value;
    if (!password) return null;

    const validation = validatePassword(password);
    return validation.isValid ? null : { weakPassword: validation.errors };
  }

  private passwordMatchValidator(form: any) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (!password || !confirmPassword) return null;
    
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  getFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    
    if (!field || !field.errors || !field.touched) {
      return '';
    }

    if (field.errors['required'] || field.errors['requiredTrue']) {
      return `${this.getFieldDisplayName(fieldName)} is required`;
    }

    if (field.errors['minlength']) {
      const requiredLength = field.errors['minlength'].requiredLength;
      return `${this.getFieldDisplayName(fieldName)} must be at least ${requiredLength} characters`;
    }

    if (field.errors['invalidEmail']) {
      return 'Please enter a valid email address';
    }

    if (field.errors['weakPassword']) {
      return field.errors['weakPassword'][0] || 'Password is too weak';
    }

    if (fieldName === 'confirmPassword' && this.registerForm.errors?.['passwordMismatch']) {
      return 'Passwords do not match';
    }

    return 'Invalid input';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: Record<string, string> = {
      firstName: 'First name',
      lastName: 'Last name',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Password confirmation',
      acceptTerms: 'Terms acceptance'
    };
    return displayNames[fieldName] || fieldName;
  }

  async onSubmit(): Promise<void> {
    if (!this.registerForm.valid) {
      this.markAllFieldsAsTouched();
      return;
    }

    const { firstName, lastName, email, password } = this.registerForm.value;
    
    try {
      await this.authService.register({ firstName, lastName, email, password });
      this.toastService.success('Account created successfully! Welcome!');
      this.router.navigate(['/breeds']);
    } catch (error) {
      this.toastService.error(error instanceof Error ? error.message : 'Registration failed');
    }
  }

  private markAllFieldsAsTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.markAsTouched();
    });
  }
}