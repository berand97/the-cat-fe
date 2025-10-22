import { Injectable, signal, computed, inject } from '@angular/core';
import { Breed, Cat } from '../../../core/models/cat.model';
import { CatApiService, ToastService } from '../../../core';

@Injectable({
  providedIn: 'root'
})
export class BreedsStore {
  private catApiService = inject(CatApiService);
  private toastService = inject(ToastService);

  private readonly _breeds = signal<Breed[]>([]);
  private readonly _selectedBreed = signal<Breed | null>(null);
  private readonly _breedCats = signal<Cat[]>([]);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly breeds = this._breeds.asReadonly();
  readonly selectedBreed = this._selectedBreed.asReadonly();
  readonly breedCats = this._breedCats.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly hasBreeds = computed(() => this._breeds().length > 0);
  readonly selectedBreedName = computed(() => this._selectedBreed()?.name || '');
  readonly breedCount = computed(() => this._breeds().length);

  constructor() {
    this.loadBreeds();
  }

  async loadBreeds(): Promise<void> {
    if (this._isLoading()) return;

    this._isLoading.set(true);
    this._error.set(null);

    try {
      this.catApiService.getAllBreeds().subscribe({
        next: (breeds) => {
          this._breeds.set(breeds);
          this._isLoading.set(false);
        },
        error: (error) => {
          const errorMessage = 'Failed to load breeds';
          this._error.set(errorMessage);
          this._isLoading.set(false);
          this.toastService.error(errorMessage);
        }
      });
    } catch (error) {
      const errorMessage = 'Failed to load breeds';
      this._error.set(errorMessage);
      this._isLoading.set(false);
      this.toastService.error(errorMessage);
    }
  }

  selectBreed(breed: Breed): void {
    this._selectedBreed.set(breed);
    this.loadBreedCats(breed.id);
  }

  clearSelection(): void {
    this._selectedBreed.set(null);
    this._breedCats.set([]);
  }

  private async loadBreedCats(breedId: string): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      this.catApiService.getCatsByBreed(breedId, 12).subscribe({
        next: (cats) => {
          this._breedCats.set(cats);
          this._isLoading.set(false);
        },
        error: (error) => {
          const errorMessage = 'Failed to load cats for this breed';
          this._error.set(errorMessage);
          this._isLoading.set(false);
          this.toastService.error(errorMessage);
        }
      });
    } catch (error) {
      const errorMessage = 'Failed to load cats for this breed';
      this._error.set(errorMessage);
      this._isLoading.set(false);
      this.toastService.error(errorMessage);
    }
  }

  getBreedById(id: string): Breed | undefined {
    return this._breeds().find(breed => breed.id === id);
  }

  refresh(): void {
    this.loadBreeds();
  }
}