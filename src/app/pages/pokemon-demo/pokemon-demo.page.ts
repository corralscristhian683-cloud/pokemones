import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { HttpClientModule } from '@angular/common/http';
import { PokemonSearchSelectorComponent } from '../../components/pokemon-search-selector/pokemon-search-selector.component';
import { Pokemon } from '../../components/pokemon-search-selector/models/pokemon.interface';

@Component({
  selector: 'app-pokemon-demo',
  standalone: true,
  imports: [
    CommonModule, 
    IonicModule, 
    HttpClientModule,
    PokemonSearchSelectorComponent
  ],
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        <ion-title>Pokemon Search Demo</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true" class="demo-content">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Pokemon Search Demo</ion-title>
        </ion-toolbar>
      </ion-header>

      <div class="demo-container">
        
        <!-- Instructions Card -->
        <ion-card class="instructions-card">
          <ion-card-header>
            <ion-card-title>
              <ion-icon name="information-circle-outline"></ion-icon>
              How to Use
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ul>
              <li>Search for Pokemon by typing in the search bar</li>
              <li>Scroll down to load more Pokemon automatically</li>
              <li>Tap on any Pokemon card to see detailed information</li>
              <li>The app works offline with cached data</li>
            </ul>
          </ion-card-content>
        </ion-card>

        <!-- Pokemon Selector Component -->
        <div class="selector-wrapper">
          <app-pokemon-search-selector
            [initialPokemonCount]="20"
            [enableInfiniteScroll]="true"
            (pokemonSelected)="onPokemonSelected($event)">
          </app-pokemon-search-selector>
        </div>

        <!-- Selected Pokemon Info -->
        <ion-card *ngIf="selectedPokemon" class="selected-pokemon-card">
          <ion-card-header>
            <ion-card-title>
              <ion-icon name="star-outline"></ion-icon>
              Last Selected Pokemon
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="selected-pokemon-info">
              <div class="pokemon-avatar">
                <img 
                  [src]="getSelectedPokemonImage()" 
                  [alt]="selectedPokemon.name"
                  (error)="onImageError($event)">
              </div>
              <div class="pokemon-details">
                <h3>{{ selectedPokemon.name | titlecase }}</h3>
                <p class="pokemon-id">ID: #{{ selectedPokemon.id.toString().padStart(3, '0') }}</p>
                <div class="pokemon-types">
                  <ion-chip 
                    *ngFor="let type of selectedPokemon.types" 
                    [class]="'type-' + type.type.name"
                    size="small">
                    {{ type.type.name | titlecase }}
                  </ion-chip>
                </div>
                <div class="pokemon-stats">
                  <p><strong>Height:</strong> {{ formatHeight(selectedPokemon.height) }}</p>
                  <p><strong>Weight:</strong> {{ formatWeight(selectedPokemon.weight) }}</p>
                </div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Debug Info (Optional) -->
        <ion-card *ngIf="showDebugInfo" class="debug-card">
          <ion-card-header>
            <ion-card-title>
              <ion-icon name="bug-outline"></ion-icon>
              Debug Information
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p><strong>Total Selections:</strong> {{ selectionCount }}</p>
            <p><strong>Last Selection Time:</strong> {{ lastSelectionTime | date:'medium' }}</p>
            <ion-button 
              fill="outline" 
              size="small" 
              (click)="toggleDebugInfo()">
              Hide Debug Info
            </ion-button>
          </ion-card-content>
        </ion-card>

      </div>

      <!-- Floating Action Button -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button (click)="toggleDebugInfo()">
          <ion-icon name="bug-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>

    </ion-content>
  `,
  styles: [`
    .demo-content {
      --background: #f5f5f5;
    }

    .demo-container {
      padding: 16px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .instructions-card {
      margin-bottom: 16px;
    }

    .instructions-card ion-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ion-color-primary);
    }

    .instructions-card ul {
      margin: 0;
      padding-left: 20px;
    }

    .instructions-card li {
      margin-bottom: 8px;
      color: var(--ion-color-medium);
    }

    .selector-wrapper {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      margin-bottom: 16px;
      height: 600px;
    }

    .selected-pokemon-card {
      margin-bottom: 16px;
    }

    .selected-pokemon-card ion-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ion-color-success);
    }

    .selected-pokemon-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .pokemon-avatar {
      flex-shrink: 0;
    }

    .pokemon-avatar img {
      width: 80px;
      height: 80px;
      object-fit: contain;
      border-radius: 8px;
      background: var(--ion-color-light);
    }

    .pokemon-details {
      flex: 1;
    }

    .pokemon-details h3 {
      margin: 0 0 4px 0;
      font-size: 1.3rem;
      color: var(--ion-color-dark);
    }

    .pokemon-id {
      margin: 0 0 8px 0;
      color: var(--ion-color-medium);
      font-size: 0.9rem;
    }

    .pokemon-types {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .pokemon-stats p {
      margin: 4px 0;
      font-size: 0.9rem;
      color: var(--ion-color-medium);
    }

    .debug-card {
      margin-bottom: 80px; /* Space for FAB */
    }

    .debug-card ion-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ion-color-warning);
    }

    /* Pokemon Type Colors */
    .type-normal { --background: #A8A878; }
    .type-fire { --background: #F08030; }
    .type-water { --background: #6890F0; }
    .type-electric { --background: #F8D030; color: #333; }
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
      .demo-container {
        padding: 8px;
      }
      
      .selector-wrapper {
        height: 500px;
      }
      
      .selected-pokemon-info {
        flex-direction: column;
        text-align: center;
      }
      
      .pokemon-avatar {
        align-self: center;
      }
    }
  `]
})
export class PokemonDemoPage {
  selectedPokemon: Pokemon | null = null;
  selectionCount: number = 0;
  lastSelectionTime: Date | null = null;
  showDebugInfo: boolean = false;

  onPokemonSelected(pokemon: Pokemon): void {
    this.selectedPokemon = pokemon;
    this.selectionCount++;
    this.lastSelectionTime = new Date();
    
    console.log('Pokemon selected:', pokemon);
    
    // Optional: Show a toast notification
    // this.presentToast(`Selected ${pokemon.name}!`);
  }

  getSelectedPokemonImage(): string {
    if (!this.selectedPokemon) return '';
    
    return this.selectedPokemon.sprites?.other?.['official-artwork']?.front_default || 
           this.selectedPokemon.sprites?.front_default || 
           'assets/images/pokemon-placeholder.png';
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/pokemon-placeholder.png';
  }

  formatHeight(height: number): string {
    const meters = height / 10;
    return `${meters} m`;
  }

  formatWeight(weight: number): string {
    const kg = weight / 10;
    return `${kg} kg`;
  }

  toggleDebugInfo(): void {
    this.showDebugInfo = !this.showDebugInfo;
  }

  // Optional: Add toast notification
  /*
  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }
  */
}