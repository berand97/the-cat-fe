import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { API_CONFIG } from '../constants/app.constants';
import { Cat, Breed } from '../models/cat.model';
import { SearchParams } from '../models/common.model';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CatApiService {
  private http = inject(HttpClient);

  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  getRandomCats(limit: number = API_CONFIG.DEFAULT_LIMIT): Observable<Cat[]> {
    this.isLoading.set(true);
    this.error.set(null);

    const params = new HttpParams().set('limit', limit.toString());

    return this.http.get<ApiResponse<Cat[]>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.IMAGES.RANDOM}`, {
      params
    }).pipe(
      map(response => response.data || []),
      catchError(error => {
        this.error.set(error.message || 'Error fetching random cats');
        this.isLoading.set(false);
        return throwError(() => error);
      }),
      map(cats => {
        this.isLoading.set(false);
        return cats;
      })
    );
  }

  getAllBreeds(): Observable<Breed[]> {
    this.isLoading.set(true);
    this.error.set(null);

    return this.http.get<ApiResponse<Breed[]>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BREEDS}`).pipe(
      map(response => response.data || []),
      catchError(error => {
        this.error.set(error.message || 'Error fetching breeds');
        this.isLoading.set(false);
        return throwError(() => error);
      }),
      map(breeds => {
        this.isLoading.set(false);
        return breeds;
      })
    );
  }

  getBreedById(breedId: string): Observable<Breed> {
    this.isLoading.set(true);
    this.error.set(null);

    return this.http.get<ApiResponse<Breed>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BREED_BY_ID}/${breedId}`).pipe(
      map(response => response.data),
      catchError(error => {
        this.error.set(error.message || 'Error fetching breed');
        this.isLoading.set(false);
        return throwError(() => error);
      }),
      map(breed => {
        this.isLoading.set(false);
        return breed;
      })
    );
  }

  getCatsByBreed(breedId: string, limit: number = API_CONFIG.DEFAULT_LIMIT): Observable<Cat[]> {
    this.isLoading.set(true);
    this.error.set(null);

    const params = new HttpParams().set('limit', limit.toString());
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.IMAGES.BY_BREED}/${breedId}`;

    return this.http.get<ApiResponse<Cat[]>>(url, { params }).pipe(
      map(response => response.data || []),
      catchError(error => {
        this.error.set(error.message || 'Error fetching cats by breed');
        this.isLoading.set(false);
        return throwError(() => error);
      }),
      map(cats => {
        this.isLoading.set(false);
        return cats;
      })
    );
  }

  searchBreeds(query: string): Observable<Breed[]> {
    this.isLoading.set(true);
    this.error.set(null);

    const params = new HttpParams().set('q', query);

    return this.http.get<ApiResponse<Breed[]>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BREED_SEARCH}`, {
      params
    }).pipe(
      map(response => response.data || []),
      catchError(error => {
        this.error.set(error.message || 'Error searching breeds');
        this.isLoading.set(false);
        return throwError(() => error);
      }),
      map(breeds => {
        this.isLoading.set(false);
        return breeds;
      })
    );
  }

  searchCats(searchParams: SearchParams): Observable<Cat[]> {
    this.isLoading.set(true);
    this.error.set(null);

    if (searchParams.breedId) {
      return this.getCatsByBreed(searchParams.breedId, searchParams.limit);
    }

    return this.getRandomCats(searchParams.limit || API_CONFIG.DEFAULT_LIMIT);
  }

  syncBreeds(): Observable<any> {
    this.isLoading.set(true);
    this.error.set(null);

    return this.http.post<ApiResponse<any>>(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BREED_SYNC}`, {}).pipe(
      map(response => response.data),
      catchError(error => {
        this.error.set(error.message || 'Error syncing breeds');
        this.isLoading.set(false);
        return throwError(() => error);
      }),
      map(result => {
        this.isLoading.set(false);
        return result;
      })
    );
  }
}
