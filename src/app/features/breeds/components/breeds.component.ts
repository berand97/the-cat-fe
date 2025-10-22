import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BreedsStore } from '../store/breeds.store';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { SafeUrlPipe } from '../../../shared/pipes/safe-url.pipe';

@Component({
  selector: 'app-breeds',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardComponent,
    ButtonComponent,
    LoadingSpinnerComponent,
    SafeUrlPipe
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">Cat Breeds</h1>
        <p class="mt-2 text-gray-600">Discover different cat breeds and their characteristics</p>
      </div>

      <!-- Loading State -->
      @if (breedsStore.isLoading()) {
        <div class="flex justify-center py-12">
          <app-loading-spinner size="lg" message="Loading breeds..."></app-loading-spinner>
        </div>
      }

      <!-- Error State -->
      @if (breedsStore.error() && !breedsStore.isLoading()) {
        <div class="text-center py-12">
          <div class="text-red-600 mb-4">
            <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">Error loading breeds</h3>
          <p class="mt-1 text-gray-500">{{ breedsStore.error() }}</p>
          <div class="mt-4">
            <app-button (clicked)="refresh()" variant="primary">
              Try Again
            </app-button>
          </div>
        </div>
      }

      <!-- Breeds Dropdown -->
      @if (breedsStore.hasBreeds() && !breedsStore.isLoading()) {
        <div class="bg-white p-6 rounded-lg shadow-sm border">
          <label for="breed-select" class="block text-sm font-medium text-gray-700 mb-2">
            Select a Breed
          </label>
          <select
            id="breed-select"
            (change)="onBreedChange($event)"
            class="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Choose a breed...</option>
            @for (breed of breedsStore.breeds(); track breed.id) {
              <option [value]="breed.id">{{ breed.name }}</option>
            }
          </select>
        </div>
      }

      <!-- Selected Breed Details -->
      @if (breedsStore.selectedBreed()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Breed Information -->
          <div class="lg:col-span-1">
            <app-card [title]="breedsStore.selectedBreed()!.name" [subtitle]="'Origin: ' + breedsStore.selectedBreed()!.origin">
              <div class="space-y-4">
                <div>
                  <h4 class="font-medium text-gray-900">Description</h4>
                  <p class="mt-1 text-gray-600">{{ breedsStore.selectedBreed()!.description }}</p>
                </div>
                
                <div>
                  <h4 class="font-medium text-gray-900">Temperament</h4>
                  <p class="mt-1 text-gray-600">{{ breedsStore.selectedBreed()!.temperament }}</p>
                </div>
                
                <div>
                  <h4 class="font-medium text-gray-900">Life Span</h4>
                  <p class="mt-1 text-gray-600">{{ breedsStore.selectedBreed()!.life_span }} years</p>
                </div>
                
                <div>
                  <h4 class="font-medium text-gray-900">Weight</h4>
                  <p class="mt-1 text-gray-600">{{ breedsStore.selectedBreed()!.weight.metric }} kg</p>
                </div>

                @if (breedsStore.selectedBreed()!.wikipedia_url) {
                  <div>
                    <a 
                      [href]="breedsStore.selectedBreed()!.wikipedia_url" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      class="inline-flex items-center text-blue-600 hover:text-blue-500"
                    >
                      Learn more on Wikipedia
                      <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                }
              </div>
            </app-card>
          </div>

          <!-- Cat Images -->
          <div class="lg:col-span-2">
            <app-card title="Photos" [subtitle]="'Photos of ' + breedsStore.selectedBreed()!.name + ' cats'">
              @if (breedsStore.isLoading()) {
                <div class="flex justify-center py-8">
                  <app-loading-spinner message="Loading photos..."></app-loading-spinner>
                </div>
              } @else if (breedsStore.breedCats().length > 0) {
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  @for (cat of breedsStore.breedCats(); track cat.id) {
                    <div class="relative group cursor-pointer rounded-lg overflow-hidden bg-gray-100">
                      <img
                        [src]="cat.url | safeUrl"
                        [alt]="'Cat of breed ' + breedsStore.selectedBreed()!.name"
                        class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                        (error)="onImageError($event)"
                      />
                      <div class="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-20 transition-colors duration-200"></div>
                    </div>
                  }
                </div>
              } @else {
                <div class="text-center py-8">
                  <p class="text-gray-500">No photos available for this breed</p>
                </div>
              }
            </app-card>
          </div>
        </div>
      }

      <!-- Breeds Overview -->
      @if (!breedsStore.selectedBreed() && breedsStore.hasBreeds() && !breedsStore.isLoading()) {
        <div class="text-center py-12">
          <h2 class="text-xl font-semibold text-gray-900">{{ breedsStore.breedCount() }} Cat Breeds Available</h2>
          <p class="mt-2 text-gray-600">Select a breed from the dropdown above to learn more about it</p>
        </div>
      }
    </div>
  `,
  styles: []
})
export class BreedsComponent {
  breedsStore = inject(BreedsStore);

  onBreedChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const breedId = target.value;
    
    if (breedId) {
      const breed = this.breedsStore.getBreedById(breedId);
      if (breed) {
        this.breedsStore.selectBreed(breed);
      }
    } else {
      this.breedsStore.clearSelection();
    }
  }

  refresh(): void {
    this.breedsStore.refresh();
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/placeholder-cat.jpg';
  }
}