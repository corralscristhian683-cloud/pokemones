import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./pages/pokemon-demo/pokemon-demo.page').then(m => m.PokemonDemoPage)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
];