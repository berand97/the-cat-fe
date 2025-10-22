import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Cat } from '../../../core/models/cat.model';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { debounce } from '../../../shared/utils/common.utils';
import { BreedsStore } from '../../breeds/store/breeds.store';
import { CatApiService } from '../../../core/services/cat-api';
import { CardComponent } from '../../../shared';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonComponent,
    LoadingSpinnerComponent,
    CardComponent
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">Search Cats</h1>
        <p class="mt-2 text-gray-600">Find cats by breed and explore the collection</p>
      </div>

      <!-- Search Form -->
      <app-card>
        <form [formGroup]="searchForm" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="breed-select" class="block text-sm font-medium text-gray-700 mb-2">
                Breed
              </label>
              <select
                id="breed-select"
                formControlName="breedId"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All breeds</option>
                @for (breed of breedsStore.breeds(); track breed.id) {
                  <option [value]="breed.id">{{ breed.name }}</option>
                }
              </select>
            </div>

            <div>
              <label for="limit" class="block text-sm font-medium text-gray-700 mb-2">
                Number of results
              </label>
              <select
                id="limit"
                formControlName="limit"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="10">10 cats</option>
                <option value="20">20 cats</option>
              </select>
            </div>
          </div>

          <div class="flex gap-2">
            <app-button
              type="button"
              variant="primary"
              [disabled]="isLoading()"
              (clicked)="searchCats()"
            >
              Search
            </app-button>
            
            <app-button
              type="button"
              variant="secondary"
              [disabled]="isLoading()"
              (clicked)="clearSearch()"
            >
              Clear
            </app-button>
          </div>
        </form>
      </app-card>

      @if (isLoading()) {
        <div class="flex justify-center py-12">
          <app-loading-spinner size="lg" message="Searching for cats..."></app-loading-spinner>
        </div>
      }

      @if (error() && !isLoading()) {
        <div class="text-center py-12">
          <div class="text-red-600 mb-4">
            <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">Search failed</h3>
          <p class="mt-1 text-gray-500">{{ error() }}</p>
          <div class="mt-4">
            <app-button (clicked)="searchCats()" variant="primary">
              Try Again
            </app-button>
          </div>
        </div>
      }

      @if (searchResults().length > 0 && !isLoading()) {
        <div>
          <h2 class="text-xl font-semibold text-gray-900 mb-4">
            Search Results ({{ searchResults().length }} cats found)
          </h2>
          
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            @for (cat of searchResults(); track cat.id) {
              <div class="bg-white rounded-lg shadow-md overflow-hidden">
                <div style="width: 300px; height: 300px;">
                  <img
                    [src]="cat.url"
                    [alt]="getCatAltText(cat)"
                    style="width: 100%; height: 100%; display: block; object-fit: cover;"
                    (error)="onImageError($event)"
                  />
                </div>
                
                @if (cat.breeds && cat.breeds.length > 0) {
                  <div class="p-4">
                    <h3 class="font-medium text-gray-900">{{ getBreedName(cat.breeds[0]) }}</h3>
                    <p class="text-sm text-gray-600 mt-1">{{ getBreedOrigin(cat.breeds[0]) }}</p>
                    @if (getBreedTemperament(cat.breeds[0])) {
                      <p class="text-xs text-gray-500 mt-2 line-clamp-2">
                        {{ getBreedTemperament(cat.breeds[0]) }}
                      </p>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
        
      @if (searchResults().length === 0 && !isLoading() && hasSearched()) {
        <div class="text-center py-12">
          <div class="text-gray-400 mb-4">
            <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">No cats found</h3>
          <p class="mt-1 text-gray-500">Try adjusting your search criteria</p>
        </div>
      }

      
      @if (searchResults().length === 0 && !isLoading() && !hasSearched()) {
        <div class="text-center py-12">
          <div class="text-gray-400 mb-4">
            <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">Ready to search</h3>
          <p class="mt-1 text-gray-500">Select your preferences and click search to find cats</p>
        </div>
      }
    </div>

  `,
  styles: []
})
export class SearchComponent {
  private fb = inject(FormBuilder);
  private catApiService = inject(CatApiService);
  breedsStore = inject(BreedsStore);

  searchForm: FormGroup;
  searchResults = signal<Cat[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  hasSearched = signal(false);

  private debouncedSearch = debounce(() => this.performSearch(), 300);

  constructor() {
    this.searchForm = this.fb.group({
      breedId: [''],
      limit: [20]
    });

    this.searchForm.valueChanges.subscribe(() => {
      if (this.hasSearched()) {
        this.debouncedSearch();
      }
    });
  }

  searchCats(): void {
    this.hasSearched.set(true);
    this.performSearch();
  }

  private performSearch(): void {
    const { breedId, limit } = this.searchForm.value;
    
    this.isLoading.set(true);
    this.error.set(null);

    const searchParams = {
      breedId: breedId || undefined,
      limit: parseInt(limit) || 20,
      page: 1
    };

    this.catApiService.searchCats(searchParams).subscribe({
      next: (cats) => {
        this.searchResults.set(cats);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.error.set('Failed to search cats. Please try again.');
        this.isLoading.set(false);
        this.searchResults.set([]);
      }
    });
  }

  clearSearch(): void {
    this.searchForm.reset({
      breedId: '',
      limit: 20
    });
    this.searchResults.set([]);
    this.hasSearched.set(false);
    this.error.set(null);
  }

  getCatAltText(cat: Cat): string {
    if (cat.breeds && cat.breeds.length > 0) {
      const breedName = this.getBreedName(cat.breeds[0]);
      return `${breedName} cat`;
    }
    return 'Cat photo';
  }

  getBreedName(breed: any): string {
    if (typeof breed === 'string') {
      return breed;
    }
    return breed?.name || 'Unknown breed';
  }

  getBreedOrigin(breed: any): string {
    if (typeof breed === 'string') {
      return '';
    }
    return breed?.origin || '';
  }

  getBreedTemperament(breed: any): string {
    if (typeof breed === 'string') {
      return '';
    }
    return breed?.temperament || '';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.background = 'red';
    img.style.color = 'white';
    img.innerHTML = 'ERROR';
  }

  onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.backgroundColor = 'green';
  }
}