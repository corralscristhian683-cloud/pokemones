import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Pokemon } from '../models/pokemon.interface';

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-modal [isOpen]="visible" (didDismiss)="onClose()">
      <ng-template>
        <ion-header>
          <ion-toolbar>
            <ion-title *ngIf="pokemon">
              {{ pokemon.name | titlecase }}
              <span class="pokemon-id">#{{ pokemon.id.toString().padStart(3, '0') }}</span>
            </ion-title>
            <ion-buttons slot="end">
              <ion-button (click)="onClose()">
                <ion-icon name="close"></ion-icon>
              </ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="pokemon-detail-content">
          <div *ngIf="pokemon" class="pokemon-detail-container">
            
            <!-- Pokemon Image Section -->
            <div class="pokemon-image-section">
              <div class="pokemon-image-container">
                <img 
                  [src]="getPokemonImage(pokemon)" 
                  [alt]="pokemon.name"
                  (error)="onImageError($event)"
                  class="pokemon-main-image">
              </div>
              
              <!-- Pokemon Types -->
              <div class="pokemon-types-section">
                <h4>Type</h4>
                <div class="pokemon-types">
                  <ion-chip 
                    *ngFor="let type of pokemon.types" 
                    [class]="'type-' + type.type.name">
                    {{ type.type.name | titlecase }}
                  </ion-chip>
                </div>
              </div>
            </div>

            <!-- Pokemon Basic Info -->
            <div class="pokemon-basic-info">
              <div class="info-grid">
                <div class="info-item">
                  <ion-icon name="resize-outline"></ion-icon>
                  <div>
                    <span class="info-label">Height</span>
                    <span class="info-value">{{ formatHeight(pokemon.height) }}</span>
                  </div>
                </div>
                
                <div class="info-item">
                  <ion-icon name="barbell-outline"></ion-icon>
                  <div>
                    <span class="info-label">Weight</span>
                    <span class="info-value">{{ formatWeight(pokemon.weight) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pokemon Abilities -->
            <div class="pokemon-abilities-section">
              <h4>Abilities</h4>
              <div class="abilities-grid">
                <ion-chip 
                  *ngFor="let ability of pokemon.abilities"
                  [class]="ability.is_hidden ? 'ability-hidden' : 'ability-normal'">
                  {{ ability.ability.name | titlecase }}
                  <ion-icon 
                    *ngIf="ability.is_hidden" 
                    name="eye-off-outline" 
                    size="small">
                  </ion-icon>
                </ion-chip>
              </div>
            </div>

            <!-- Pokemon Stats -->
            <div class="pokemon-stats-section">
              <h4>Base Stats</h4>
              <div class="stats-container">
                <div 
                  *ngFor="let stat of pokemon.stats" 
                  class="stat-item">
                  <div class="stat-info">
                    <span class="stat-name">{{ formatStatName(stat.stat.name) }}</span>
                    <span class="stat-value">{{ stat.base_stat }}</span>
                  </div>
                  <div class="stat-bar-container">
                    <div 
                      class="stat-bar" 
                      [style.width.%]="getStatPercentage(stat.base_stat)"
                      [class]="getStatClass(stat.stat.name)">
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </ion-content>
      </ng-template>
    </ion-modal>
  `,
  styles: [`
    .pokemon-detail-content {
      --padding-start: 0;
      --padding-end: 0;
    }

    .pokemon-detail-container {
      padding: 0;
    }

    .pokemon-id {
      color: var(--ion-color-medium);
      font-size: 0.9rem;
      margin-left: 8px;
    }

    .pokemon-image-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 24px;
      text-align: center;
      color: white;
    }

    .pokemon-image-container {
      margin-bottom: 20px;
    }

    .pokemon-main-image {
      width: 150px;
      height: 150px;
      object-fit: contain;
      filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
    }

    .pokemon-types-section h4 {
      margin: 0 0 12px 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .pokemon-types {
      display: flex;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .pokemon-basic-info {
      padding: 20px;
      background: var(--ion-color-light);
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .info-item ion-icon {
      font-size: 24px;
      color: var(--ion-color-primary);
    }

    .info-label {
      display: block;
      font-size: 0.8rem;
      color: var(--ion-color-medium);
      margin-bottom: 2px;
    }

    .info-value {
      display: block;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--ion-color-dark);
    }

    .pokemon-abilities-section, .pokemon-stats-section {
      padding: 20px;
    }

    .pokemon-abilities-section h4, .pokemon-stats-section h4 {
      margin: 0 0 16px 0;
      font-size: 1.2rem;
      font-weight: 600;
      color: var(--ion-color-dark);
    }

    .abilities-grid {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ability-normal {
      --background: var(--ion-color-primary);
      --color: white;
    }

    .ability-hidden {
      --background: var(--ion-color-warning);
      --color: white;
    }

    .stats-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .stat-item {
      background: white;
      padding: 12px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .stat-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .stat-name {
      font-weight: 500;
      color: var(--ion-color-dark);
      text-transform: capitalize;
    }

    .stat-value {
      font-weight: 600;
      color: var(--ion-color-primary);
    }

    .stat-bar-container {
      background: var(--ion-color-light);
      height: 6px;
      border-radius: 3px;
      overflow: hidden;
    }

    .stat-bar {
      height: 100%;
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .stat-hp { background: #FF5959; }
    .stat-attack { background: #F5AC78; }
    .stat-defense { background: #FAE078; }
    .stat-special-attack { background: #9DB7F5; }
    .stat-special-defense { background: #A7DB8D; }
    .stat-speed { background: #FA92B2; }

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
      .pokemon-main-image {
        width: 120px;
        height: 120px;
      }
      
      .info-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PokemonDetailComponent {
  @Input() pokemon: Pokemon | null = null;
  @Input() visible: boolean = false;

  @Output() close = new EventEmitter<void>();

  onClose(): void {
    this.close.emit();
  }

  getPokemonImage(pokemon: Pokemon): string {
    return pokemon.sprites?.other?.['official-artwork']?.front_default || 
           pokemon.sprites?.front_default || 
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

  formatStatName(statName: string): string {
    const statNames: { [key: string]: string } = {
      'hp': 'HP',
      'attack': 'Attack',
      'defense': 'Defense',
      'special-attack': 'Sp. Attack',
      'special-defense': 'Sp. Defense',
      'speed': 'Speed'
    };
    return statNames[statName] || statName;
  }

  getStatPercentage(statValue: number): number {
    // Max stat value is typically around 255, but we'll use 200 for better visualization
    return Math.min((statValue / 200) * 100, 100);
  }

  getStatClass(statName: string): string {
    const classMap: { [key: string]: string } = {
      'hp': 'stat-hp',
      'attack': 'stat-attack',
      'defense': 'stat-defense',
      'special-attack': 'stat-special-attack',
      'special-defense': 'stat-special-defense',
      'speed': 'stat-speed'
    };
    return classMap[statName] || 'stat-hp';
  }
}