import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PokemonService } from './pokemon.service';
import { Pokemon, PokemonListResponse } from '../models/pokemon.interface';

describe('PokemonService', () => {
  let service: PokemonService;
  let httpMock: HttpTestingController;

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
      front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
      other: {
        'official-artwork': {
          front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png'
        }
      }
    },
    types: [
      {
        slot: 1,
        type: { name: 'grass', url: 'https://pokeapi.co/api/v2/type/12/' }
      }
    ],
    stats: [
      {
        base_stat: 45,
        effort: 0,
        stat: { name: 'hp', url: 'https://pokeapi.co/api/v2/stat/1/' }
      }
    ],
    abilities: [
      {
        ability: { name: 'overgrow', url: 'https://pokeapi.co/api/v2/ability/65/' },
        is_hidden: false,
        slot: 1
      }
    ],
    height: 7,
    weight: 69,
    species: {
      name: 'bulbasaur',
      url: 'https://pokeapi.co/api/v2/pokemon-species/1/'
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PokemonService]
    });
    service = TestBed.inject(PokemonService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getPokemonList', () => {
    it('should fetch Pokemon list successfully', () => {
      service.getPokemonList(20, 0).subscribe(response => {
        expect(response).toEqual(mockPokemonListResponse);
      });

      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon?limit=20&offset=0');
      expect(req.request.method).toBe('GET');
      req.flush(mockPokemonListResponse);
    });

    it('should handle HTTP errors', () => {
      service.getPokemonList().subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain('Server error');
        }
      });

      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon?limit=20&offset=0');
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should use cache for repeated requests', () => {
      // First request
      service.getPokemonList(20, 0).subscribe();
      const req1 = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon?limit=20&offset=0');
      req1.flush(mockPokemonListResponse);

      // Second request should use cache (no HTTP call)
      service.getPokemonList(20, 0).subscribe(response => {
        expect(response).toEqual(mockPokemonListResponse);
      });

      httpMock.expectNone('https://pokeapi.co/api/v2/pokemon?limit=20&offset=0');
    });
  });

  describe('getPokemonDetails', () => {
    it('should fetch Pokemon details by ID', () => {
      service.getPokemonDetails(1).subscribe(pokemon => {
        expect(pokemon).toEqual(mockPokemon);
      });

      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon/1');
      expect(req.request.method).toBe('GET');
      req.flush(mockPokemon);
    });

    it('should fetch Pokemon details by name', () => {
      service.getPokemonDetails('bulbasaur').subscribe(pokemon => {
        expect(pokemon).toEqual(mockPokemon);
      });

      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon/bulbasaur');
      req.flush(mockPokemon);
    });

    it('should handle 404 errors', () => {
      service.getPokemonDetails('nonexistent').subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Pokemon not found.');
        }
      });

      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon/nonexistent');
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('searchPokemon', () => {
    beforeEach(() => {
      // Mock the getPokemonList call that searchPokemon uses
      service.getPokemonList(1000).subscribe();
      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon?limit=1000&offset=0');
      req.flush(mockPokemonListResponse);
    });

    it('should return filtered results for valid query', () => {
      service.searchPokemon('bulba').subscribe(results => {
        expect(results.length).toBe(1);
        expect(results[0].name).toBe('bulbasaur');
      });
    });

    it('should return full list for empty query', () => {
      service.searchPokemon('').subscribe(results => {
        expect(results.length).toBe(2);
      });
    });

    it('should return full list for query less than 2 characters', () => {
      service.searchPokemon('b').subscribe(results => {
        expect(results.length).toBe(2);
      });
    });
  });

  describe('cache management', () => {
    it('should clear all caches', () => {
      // Add some data to cache first
      service.getPokemonDetails(1).subscribe();
      const req = httpMock.expectOne('https://pokeapi.co/api/v2/pokemon/1');
      req.flush(mockPokemon);

      // Clear cache
      service.clearCache();

      // Verify cache stats
      const stats = service.getCacheStats();
      expect(stats.pokemonCount).toBe(0);
      expect(stats.listCount).toBe(0);
    });

    it('should provide cache statistics', () => {
      const stats = service.getCacheStats();
      expect(stats).toEqual({ pokemonCount: 0, listCount: 0 });
    });
  });
});