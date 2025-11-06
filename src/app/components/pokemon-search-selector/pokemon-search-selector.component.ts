import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Subscription, BehaviorSubject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

import { PokemonSearchComponent } from './pokemon-search/pokemon-search.component';
import { PokemonListComponent } from './pokemon-list/pokemon-list.component';
import { PokemonDetailComponent } from './pokemon-detail/pokemon-detail.component';
import { PokemonService } from './services/pokemon.service';
import { Pokemon, PokemonListItem, SearchState } from './models/pokemon.interface';

@Component({
  selector: 'app-pokemon-search-selector',
  standalone: true,
  imports: [
    CommonModule, 
    IonicModule, 
    PokemonSearchComponent, 
    PokemonListComponent, 
    PokemonDetailComponent
  ],
  providers: [PokemonService],
  template: `
    <div class="pokemon-search-selector">
      <!-- Header -->
      <div class="selector-header">
        <h2>Pokemon Search & Selector</h2>
        <p>Search and discover your favorite Pokemon</p>
      </div>

      <!-- Search Component -->
      <app-pokemon-search
        [placeholder]="'Search Pokemon by name...'"
        [searchTerm]="searchState().query"
        (searchQuery)="onSearchQuery($event)">
      </app-pokemon-search>

      <!-- Results Info -->
      <div class="results-info" *ngIf="!searchState().loading && pokemonList().length > 0">
        <p>
          <span *ngIf="searchState().query">
            Found {{ pokemonList().length }} Pokemon matching "{{ searchState().query }}"
          </span>
          <span *ngIf="!searchState().query">
            Showing {{ pokemonList().length }} Pokemon
          </span>
        </p>
      </div>

      <!-- Pokemon List Component -->
      <app-pokemon-list
        [pokemonList]="pokemonList()"
        [loading]="searchState().loading"
        [error]="searchState().error"
        [hasMore]="searchState().hasMore && !searchState().query"
        (pokemonClick)="onPokemonSelect($event)"
        (loadMore)="onLoadMore()"
        (retry)="onRetry()">
      </app-pokemon-list>

      <!-- Pokemon Detail Modal -->
      <app-pokemon-detail
        [pokemon]="selectedPokemon()"
        [visible]="showDetail()"
        (close)="onCloseDetail()">
      </app-pokemon-detail>
    </div>
  `,
  styles: [`
    .pokemon-search-selector {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .selector-header {
      padding: 20px 16px 0 16px;
      text-align: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .selector-header h2 {
      margin: 0 0 8px 0;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .selector-header p {
      margin: 0 0 16px 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .results-info {
      padding: 8px 16px;
      background: var(--ion-color-light);
      border-bottom: 1px solid var(--ion-color-light-shade);
    }

    .results-info p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--ion-color-medium);
    }

    app-pokemon-list {
      flex: 1;
      overflow: hidden;
    }

    @media (max-width: 768px) {
      .selector-header {
        padding: 16px 12px 0 12px;
      }
      
      .selector-header h2 {
        font-size: 1.3rem;
      }
    }
  `]
})
export class PokemonSearchSelectorComponent implements OnInit, OnDestroy {
  @Input() initialPokemonCount: number = 20;
  @Input() enableInfiniteScroll: boolean = true;

  @Output() pokemonSelected = new EventEmitter<Pokemon>();

  // Signals for reactive state management
  searchState = signal<SearchState>({
    query: '',
    results: [],
    loading: false,
    error: null,
    hasMore: true,
    offset: 0
  });

  pokemonList = signal<Pokemon[]>([]);
  selectedPokemon = signal<Pokemon | null>(null);
  showDetail = signal<boolean>(false);

  private subscriptions = new Subscription();
  private searchSubject = new BehaviorSubject<string>('');
  private loadMoreSubject = new BehaviorSubject<boolean>(false);

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.setupSearchSubscription();
    this.setupLoadMoreSubscription();
    this.loadInitialPokemon();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private setupSearchSubscription(): void {
    this.subscriptions.add(
      this.searchSubject.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(query => {
          this.updateSearchState({ query, loading: true, error: null });
          
          if (!query) {
            // Load initial Pokemon list when search is cleared
            return this.pokemonService.getPokemonList(this.initialPokemonCount, 0).pipe(
              switchMap(response => 
                this.pokemonService.getMultiplePokemonDetails(response.results)
              ),
              catchError(error => {
                this.updateSearchState({ loading: false, error: error.message });
                return of([]);
              })
            );
          } else {
            // Search Pokemon
            return this.pokemonService.searchPokemon(query, 50).pipe(
              switchMap(results => 
                this.pokemonService.getMultiplePokemonDetails(results)
              ),
              catchError(error => {
                this.updateSearchState({ loading: false, error: error.message });
                return of([]);
              })
            );
          }
        })
      ).subscribe(pokemon => {
        this.pokemonList.set(pokemon);
        this.updateSearchState({ 
          loading: false, 
          results: pokemon,
          hasMore: !this.searchState().query && pokemon.length >= this.initialPokemonCount
        });
      })
    );
  }

  private setupLoadMoreSubscription(): void {
    this.subscriptions.add(
      this.loadMoreSubject.pipe(
        switchMap(() => {
          if (this.searchState().query || !this.searchState().hasMore) {
            return of([]);
          }

          const currentOffset = this.pokemonList().length;
          this.updateSearchState({ loading: true });

          return this.pokemonService.getPokemonList(this.initialPokemonCount, currentOffset).pipe(
            switchMap(response => 
              this.pokemonService.getMultiplePokemonDetails(response.results)
            ),
            catchError(error => {
              this.updateSearchState({ loading: false, error: error.message });
              return of([]);
            })
          );
        })
      ).subscribe(newPokemon => {
        if (newPokemon.length > 0) {
          const updatedList = [...this.pokemonList(), ...newPokemon];
          this.pokemonList.set(updatedList);
          this.updateSearchState({ 
            loading: false,
            hasMore: newPokemon.length >= this.initialPokemonCount,
            offset: updatedList.length
          });
        } else {
          this.updateSearchState({ loading: false });
        }
      })
    );
  }

  private loadInitialPokemon(): void {
    this.searchSubject.next('');
  }

  private updateSearchState(updates: Partial<SearchState>): void {
    this.searchState.update(current => ({ ...current, ...updates }));
  }

  onSearchQuery(query: string): void {
    this.searchSubject.next(query);
  }

  onPokemonSelect(pokemon: Pokemon): void {
    this.selectedPokemon.set(pokemon);
    this.showDetail.set(true);
    this.pokemonSelected.emit(pokemon);
  }

  onLoadMore(): void {
    if (this.enableInfiniteScroll && !this.searchState().loading) {
      this.loadMoreSubject.next(true);
    }
  }

  onRetry(): void {
    this.updateSearchState({ error: null });
    this.searchSubject.next(this.searchState().query);
  }

  onCloseDetail(): void {
    this.showDetail.set(false);
    this.selectedPokemon.set(null);
  }
}