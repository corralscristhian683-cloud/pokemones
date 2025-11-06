import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { PokemonSearchSelectorComponent } from '../pokemon-search-selector.component';
import { Pokemon } from '../models/pokemon.interface';

@Component({
  selector: 'app-pokemon-demo',
  standalone: true,
  imports: [CommonModule, IonicModule, PokemonSearchSelectorComponent],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Pokemon Search Selector Demo</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="demo-content">
      <div class="demo-container">
        
        <!-- Demo Instructions -->
        <div class="demo-instructions">
          <h3>Pokemon Search & Selector Demo</h3>
          <p>This demo shows how to use the Pokemon Search Selector component:</p>
          <ul>
            <li>Search for Pokemon by name</li>
            <li>Browse the Pokemon list with infinite scroll</li>
            <li>Click on any Pokemon to see detailed information</li>
            <li>The component is fully responsive and works on mobile devices</li>
          </ul>
        </div>

        <!-- Pokemon Selector Component -->
        <div class="selector-container">
          <app-pokemon-search-selector
            [initialPokemonCount]="20"
            [enableInfiniteScroll]="true"
            (pokemonSelected)="onPokemonSelected($event)">
          </app-pokemon-search-selector>
        </div>

        <!-- Selected Pokemon Info -->
        <div class="selected-info" *ngIf="selectedPokemon">
          <h4>Last Selected Pokemon:</h4>
          <div class="selected-card">
            <img [src]="getSelectedPokemonImage()" [alt]="selectedPokemon.name">
            <div class="selected-details">
              <h5>{{ selectedPokemon.name | titlecase }}</h5>
              <p>ID: #{{ selectedPokemon.id.toString().padStart(3, '0') }}</p>
              <div class="selected-types">
                <span 
                  *ngFor="let type of selectedPokemon.types" 
                  class="type-badge"
                  [class]="'type-' + type.type.name">
                  {{ type.type.name | titlecase }}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </ion-content>
  `,
  styles: [`
    .demo-content {
      --padding-start: 0;
      --padding-end: 0;
    }

    .demo-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .demo-instructions {
      background: var(--ion-color-light);
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 20px;
    }

    .demo-instructions h3 {
      margin: 0 0 12px 0;
      color: var(--ion-color-primary);
    }

    .demo-instructions p {
      margin: 0 0 12px 0;
      color: var(--ion-color-dark);
    }

    .demo-instructions ul {
      margin: 0;
      padding-left: 20px;
    }

    .demo-instructions li {
      margin-bottom: 8px;
      color: var(--ion-color-medium);
    }

    .selector-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      margin-bottom: 20px;
      height: 600px;
    }

    .selected-info {
      background: var(--ion-color-light);
      padding: 20px;
      border-radius: 12px;
    }

    .selected-info h4 {
      margin: 0 0 16px 0;
      color: var(--ion-color-primary);
    }

    .selected-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: white;
      padding: 16px;
      border-radius: 8px;
    }

    .selected-card img {
      width: 60px;
      height: 60px;
      object-fit: contain;
    }

    .selected-details h5 {
      margin: 0 0 4px 0;
      font-size: 1.2rem;
      color: var(--ion-color-dark);
    }

    .selected-details p {
      margin: 0 0 8px 0;
      color: var(--ion-color-medium);
      font-size: 0.9rem;
    }

    .selected-types {
      display: flex;
      gap: 4px;
    }

    .type-badge {
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 600;
      color: white;
    }

    /* Pokemon Type Colors */
    .type-normal { background: #A8A878; }
    .type-fire { background: #F08030; }
    .type-water { background: #6890F0; }
    .type-electric { background: #F8D030; color: #333; }
    .type-grass { background: #78C850; }
    .type-ice { background: #98D8D8; }
    .type-fighting { background: #C03028; }
    .type-poison { background: #A040A0; }
    .type-ground { background: #E0C068; }
    .type-flying { background: #A890F0; }
    .type-psychic { background: #F85888; }
    .type-bug { background: #A8B820; }
    .type-rock { background: #B8A038; }
    .type-ghost { background: #705898; }
    .type-dragon { background: #7038F8; }
    .type-dark { background: #705848; }
    .type-steel { background: #B8B8D0; }
    .type-fairy { background: #EE99AC; }

    @media (max-width: 768px) {
      .demo-container {
        padding: 12px;
      }
      
      .selector-container {
        height: 500px;
      }
      
      .selected-card {
        flex-direction: column;
        text-align: center;
      }
    }
  `]
})
export class PokemonDemoComponent {
  selectedPokemon: Pokemon | null = null;

  onPokemonSelected(pokemon: Pokemon): void {
    this.selectedPokemon = pokemon;
    console.log('Pokemon selected:', pokemon);
  }

  getSelectedPokemonImage(): string {
    if (!this.selectedPokemon) return '';
    
    return this.selectedPokemon.sprites?.other?.['official-artwork']?.front_default || 
           this.selectedPokemon.sprites?.front_default || 
           'assets/images/pokemon-placeholder.png';
  }
}