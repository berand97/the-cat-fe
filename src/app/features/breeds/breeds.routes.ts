import { Routes } from '@angular/router';

export const BREEDS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/breeds.component').then(m => m.BreedsComponent)
  }
];