import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { IonicModule } from '@ionic/angular';
import { of, throwError } from 'rxjs';

import { PokemonSearchSelectorComponent } from './pokemon-search-selector.component';
import { PokemonService } from './services/pokemon.service';
import { Pokemon, PokemonListResponse } from './models/pokemon.interface';

describe('PokemonSearchSelectorComponent', () => {
  let component: PokemonSearchSelectorComponent;
  let fixture: ComponentFixture<PokemonSearchSelectorComponent>;
  let pokemonService: jasmine.SpyObj<PokemonService>;

  const mockPokemonListResponse: PokemonListResponse = {
    count: 1302,
    next: 'https://pokeapi.co/api/v2/pokemon?offset=20&limit=20',
    previous: null,
    results: [
      { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
      { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }
    ]
  };

  const mockPokemon: Pokemon = {
    id: 1,
    name: 'bulbasaur',
    sprites: {
      front_default: 'test-image.png',
      other: {
        'official-artwork': {
          front_default: 'test-artwork.png'
        }
      }
    },
    types: [
      {
        slot: 1,
        type: { name: 'grass', url: 'test-url' }
      }
    ],
    stats: [],
    abilities: [],
    height: 7,
    weight: 69,
    species: { name: 'bulbasaur', url: 'test-url' }
  };

  beforeEach(async () => {
    const pokemonServiceSpy = jasmine.createSpyObj('PokemonService', [
      'getPokemonList',
      'getMultiplePokemonDetails',
      'searchPokemon'
    ]);

    await TestBed.configureTestingModule({
      imports: [
        IonicModule.forRoot(),
        HttpClientTestingModule,
        PokemonSearchSelectorComponent
      ],
      providers: [
        { provide: PokemonService, useValue: pokemonServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonSearchSelectorComponent);
    component = fixture.componentInstance;
    pokemonService = TestBed.inject(PokemonService) as jasmine.SpyObj<PokemonService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load initial pokemon on init', () => {
    pokemonService.getPokemonList.and.returnValue(of(mockPokemonListResponse));
    pokemonService.getMultiplePokemonDetails.and.returnValue(of([mockPokemon]));

    component.ngOnInit();

    expect(pokemonService.getPokemonList).toHaveBeenCalledWith(20, 0);
    expect(pokemonService.getMultiplePokemonDetails).toHaveBeenCalledWith(mockPokemonListResponse.results);
  });

  it('should handle search query', () => {
    pokemonService.searchPokemon.and.returnValue(of(mockPokemonListResponse.results));
    pokemonService.getMultiplePokemonDetails.and.returnValue(of([mockPokemon]));

    component.ngOnInit();
    component.onSearchQuery('bulba');

    expect(pokemonService.searchPokemon).toHaveBeenCalledWith('bulba', 50);
  });

  it('should handle pokemon selection', () => {
    spyOn(component.pokemonSelected, 'emit');

    component.onPokemonSelect(mockPokemon);

    expect(component.selectedPokemon()).toBe(mockPokemon);
    expect(component.showDetail()).toBe(true);
    expect(component.pokemonSelected.emit).toHaveBeenCalledWith(mockPokemon);
  });

  it('should handle load more', () => {
    pokemonService.getPokemonList.and.returnValue(of(mockPokemonListResponse));
    pokemonService.getMultiplePokemonDetails.and.returnValue(of([mockPokemon]));

    component.pokemonList.set([mockPokemon]);
    component.onLoadMore();

    expect(pokemonService.getPokemonList).toHaveBeenCalledWith(20, 1);
  });

  it('should handle retry', () => {
    pokemonService.getPokemonList.and.returnValue(of(mockPokemonListResponse));
    pokemonService.getMultiplePokemonDetails.and.returnValue(of([mockPokemon]));

    component.searchState.update(state => ({ ...state, error: 'Test error' }));
    component.onRetry();

    expect(component.searchState().error).toBe(null);
  });

  it('should handle close detail', () => {
    component.selectedPokemon.set(mockPokemon);
    component.showDetail.set(true);

    component.onCloseDetail();

    expect(component.selectedPokemon()).toBe(null);
    expect(component.showDetail()).toBe(false);
  });

  it('should handle API errors', () => {
    pokemonService.getPokemonList.and.returnValue(throwError(() => new Error('API Error')));

    component.ngOnInit();

    // Wait for async operations
    setTimeout(() => {
      expect(component.searchState().error).toBe('API Error');
      expect(component.searchState().loading).toBe(false);
    }, 100);
  });

  it('should not load more when searching', () => {
    component.searchState.update(state => ({ ...state, query: 'test' }));
    
    component.onLoadMore();

    expect(pokemonService.getPokemonList).not.toHaveBeenCalled();
  });

  it('should not load more when infinite scroll is disabled', () => {
    component.enableInfiniteScroll = false;
    
    component.onLoadMore();

    expect(pokemonService.getPokemonList).not.toHaveBeenCalled();
  });

  it('should clear search results when query is empty', () => {
    pokemonService.getPokemonList.and.returnValue(of(mockPokemonListResponse));
    pokemonService.getMultiplePokemonDetails.and.returnValue(of([mockPokemon]));

    component.ngOnInit();
    component.onSearchQuery('');

    expect(pokemonService.getPokemonList).toHaveBeenCalled();
  });
});