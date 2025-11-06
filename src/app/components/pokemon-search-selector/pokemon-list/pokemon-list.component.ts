import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Pokemon } from '../models/pokemon.interface';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-content class="pokemon-list-content">
      <!-- Loading State -->
      <div *ngIf="loading && pokemonList.length === 0" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Loading Pokemon...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error && pokemonList.length === 0" class="error-container">
        <ion-icon name="alert-circle-outline" size="large"></ion-icon>
        <h3>Oops! Something went wrong</h3>
        <p>{{ error }}</p>
        <ion-button fill="outline" (click)="onRetry()">
          <ion-icon name="refresh-outline" slot="start"></ion-icon>
          Try Again
        </ion-button>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && !error && pokemonList.length === 0" class="empty-container">
        <ion-icon name="search-outline" size="large"></ion-icon>
        <h3>No Pokemon Found</h3>
        <p>Try adjusting your search terms</p>
      </div>

      <!-- Pokemon Grid -->
      <div *ngIf="pokemonList.length > 0" class="pokemon-grid">
        <ion-card 
          *ngFor="let pokemon of pokemonList; trackBy: trackByPokemon"
          class="pokemon-card"
          (click)="onPokemonClick(pokemon)"
          button>
          
          <div class="pokemon-image-container">
            <img 
              [src]="getPokemonImage(pokemon)" 
              [alt]="pokemon.name"
              (error)="onImageError($event)"
              loading="lazy"
              class="pokemon-image">
            <div class="pokemon-id">#{{ pokemon.id.toString().padStart(3, '0') }}</div>
          </div>
          
          <ion-card-content class="pokemon-info">
            <h3 class="pokemon-name">{{ pokemon.name | titlecase }}</h3>
            <div class="pokemon-types">
              <ion-chip 
                *ngFor="let type of pokemon.types" 
                [class]="'type-' + type.type.name"
                size="small">
                {{ type.type.name | titlecase }}
              </ion-chip>
            </div>
          </ion-card-content>
        </ion-card>
      </div>

      <!-- Infinite Scroll -->
      <ion-infinite-scroll 
        *ngIf="hasMore && !loading" 
        threshold="100px" 
        (ionInfinite)="onLoadMore($event)">
        <ion-infinite-scroll-content
          loading-spinner="bubbles"
          loading-text="Loading more Pokemon...">
        </ion-infinite-scroll-content>
      </ion-infinite-scroll>

      <!-- Loading More Indicator -->
      <div *ngIf="loading && pokemonList.length > 0" class="loading-more">
        <ion-spinner name="dots"></ion-spinner>
        <p>Loading more Pokemon...</p>
      </div>
    </ion-content>
  `,
  styles: [`
    .pokemon-list-content {
      --padding-start: 8px;
      --padding-end: 8px;
    }

    .loading-container, .error-container, .empty-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
      min-height: 300px;
    }

    .loading-container ion-spinner {
      margin-bottom: 16px;
    }

    .error-container ion-icon, .empty-container ion-icon {
      color: var(--ion-color-medium);
      margin-bottom: 16px;
    }

    .error-container h3, .empty-container h3 {
      color: var(--ion-color-dark);
      margin: 0 0 8px 0;
    }

    .error-container p, .empty-container p {
      color: var(--ion-color-medium);
      margin: 0 0 16px 0;
    }

    .pokemon-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 12px;
      padding: 16px 8px;
    }

    .pokemon-card {
      margin: 0;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      cursor: pointer;
    }

    .pokemon-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .pokemon-image-container {
      position: relative;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 16px;
      text-align: center;
    }

    .pokemon-image {
      width: 80px;
      height: 80px;
      object-fit: contain;
    }

    .pokemon-id {
      position: absolute;
      top: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.1);
      color: var(--ion-color-dark);
      padding: 2px 6px;
      border-radius: 8px;
      font-size: 0.7rem;
      font-weight: bold;
    }

    .pokemon-info {
      padding: 12px;
    }

    .pokemon-name {
      margin: 0 0 8px 0;
      font-size: 1rem;
      font-weight: 600;
      color: var(--ion-color-dark);
    }

    .pokemon-types {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .loading-more {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
    }

    .loading-more ion-spinner {
      margin-bottom: 8px;
    }

    .loading-more p {
      color: var(--ion-color-medium);
      margin: 0;
      font-size: 0.9rem;
    }

    /* Pokemon Type Colors */
    .type-normal { --background: #A8A878; }
    .type-fire { --background: #F08030; }
    .type-water { --background: #6890F0; }
    .type-electric { --background: #F8D030; }
    .type-grass { --background: #78C850; }
    .type-ice { --background: #98D8D8; }
    .type-fighting { --background: #C03028; }
    .type-poison { --background: #A040A0; }
    .type-ground { --background: #E0C068; }
    .type-flying { --background: #A890F0; }
    .type-psychic { --background: #F85888; }
    .type-bug { --background: #A8B820; }
    .type-rock { --background: #B8A038; }
    .type-ghost { --background: #705898; }
    .type-dragon { --background: #7038F8; }
    .type-dark { --background: #705848; }
    .type-steel { --background: #B8B8D0; }
    .type-fairy { --background: #EE99AC; }

    @media (max-width: 768px) {
      .pokemon-grid {
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 8px;
        padding: 12px 4px;
      }
      
      .pokemon-image {
        width: 60px;
        height: 60px;
      }
    }
  `]
})
export class PokemonListComponent {
  @Input() pokemonList: Pokemon[] = [];
  @Input() loading: boolean = false;
  @Input() error: string | null = null;
  @Input() hasMore: boolean = true;

  @Output() pokemonClick = new EventEmitter<Pokemon>();
  @Output() loadMore = new EventEmitter<void>();
  @Output() retry = new EventEmitter<void>();

  trackByPokemon(index: number, pokemon: Pokemon): number {
    return pokemon.id;
  }

  onPokemonClick(pokemon: Pokemon): void {
    this.pokemonClick.emit(pokemon);
  }

  onLoadMore(event: any): void {
    this.loadMore.emit();
    event.target.complete();
  }

  onRetry(): void {
    this.retry.emit();
  }

  getPokemonImage(pokemon: Pokemon): string {
    return pokemon.sprites?.other?.['official-artwork']?.front_default || 
           pokemon.sprites?.front_default || 
           'assets/images/pokemon-placeholder.png';
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/pokemon-placeholder.png';
  }
}