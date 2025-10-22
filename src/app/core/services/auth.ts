import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { AUTH_CONFIG, API_CONFIG } from '../constants/app.constants';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  
  private readonly _user = signal<User | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _isLoading = signal<boolean>(false);

  readonly user = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token() && !!this._user());

  constructor() {
    effect(() => {
      const user = this._user();
      const token = this._token();

      if (user && token) {
        localStorage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(user));
        localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, token);
      } else {
        localStorage.removeItem(AUTH_CONFIG.USER_KEY);
        localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
        localStorage.removeItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
      }
    });

    this.initializeFromStorage();
  }

  private initializeFromStorage(): void {
    try {
      const storedUser = localStorage.getItem(AUTH_CONFIG.USER_KEY);
      const storedToken = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);

      if (storedUser && storedToken) {
        const user = JSON.parse(storedUser) as User;
        this._user.set(user);
        this._token.set(storedToken);
      }
    } catch (error) {
      this.logout();
    }
  }

  async login(credentials: LoginRequest): Promise<void> {
    this._isLoading.set(true);
    
    try {
      const response = await firstValueFrom(
        this.http.post<ApiResponse<AuthResponse>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGIN}`, credentials)
      );

      if (response.success && response.data) {
        this._user.set(response.data.user);
        this._token.set(response.data.token);
        
        if (response.data.refreshToken) {
          localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, response.data.refreshToken);
        }

        try {
          await this.getProfile();
        } catch (profileError) {
        }
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      throw new Error('Login failed: ' + (error.error?.message || error.message || 'Unknown error'));
    } finally {
      this._isLoading.set(false);
    }
  }

  async register(userData: RegisterRequest): Promise<void> {
    this._isLoading.set(true);
    
    try {
      const requestBody = {
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName
      };

      const response = await firstValueFrom(
        this.http.post<ApiResponse<AuthResponse>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REGISTER}`, requestBody)
      );

      if (response.success && response.data) {
        this._user.set(response.data.user);
        this._token.set(response.data.token);
        
        if (response.data.refreshToken) {
          localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, response.data.refreshToken);
        }

        try {
          await this.getProfile();
        } catch (profileError) {
        }
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      throw new Error('Registration failed: ' + (error.error?.message || error.message || 'Unknown error'));
    } finally {
      this._isLoading.set(false);
    }
  }

  async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
    
    if (!refreshToken) {
      this.logout();
      return false;
    }

    try {
      const response = await firstValueFrom(
        this.http.post<ApiResponse<AuthResponse>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REFRESH}`, {
          refreshToken
        })
      );

      if (response.success && response.data) {
        this._token.set(response.data.token);
        
        if (response.data.refreshToken) {
          localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, response.data.refreshToken);
        }
        
        return true;
      } else {
        this.logout();
        return false;
      }
    } catch (error) {
      this.logout();
      return false;
    }
  }

  async getProfile(): Promise<void> {
    const token = this._token();
    
    if (!token) {
      this.logout();
      return;
    }

    try {
      const response = await firstValueFrom(
        this.http.get<ApiResponse<User>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.PROFILE}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      );

      if (response.success && response.data) {
        this._user.set(response.data);
      }
    } catch (error) {
      this.logout();
    }
  }

  async logout(): Promise<void> {
    const token = this._token();
    
    if (token) {
      try {
        await firstValueFrom(
          this.http.post(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGOUT}`, {}, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
        );
      } catch (error) {
      }
    }

    this._user.set(null);
    this._token.set(null);
  }

}