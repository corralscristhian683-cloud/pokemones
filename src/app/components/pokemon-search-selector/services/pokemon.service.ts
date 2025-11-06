import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of, BehaviorSubject } from 'rxjs';
import { catchError, map, retry, delay } from 'rxjs/operators';
import { 
  Pokemon, 
  PokemonListResponse, 
  PokemonListItem,
  isPokemon,
  isPokemonListResponse 
} from '../models/pokemon.interface';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private readonly baseUrl = 'https://pokeapi.co/api/v2';
  private readonly pokemonCache = new Map<string, Pokemon>();
  private readonly listCache = new Map<string, PokemonListResponse>();
  private readonly cacheExpiry = 60 * 60 * 1000; // 1 hour in milliseconds
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCacheFromStorage();
  }

  /**
   * Handle HTTP errors with user-friendly messages
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Network error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 0:
          errorMessage = 'No internet connection. Please check your network.';
          break;
        case 404:
          errorMessage = 'Pokemon not found.';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }
    
    console.error('Pokemon Service Error:', error);
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Load cache from session storage on service initialization
   */
  private loadCacheFromStorage(): void {
    try {
      const cachedList = sessionStorage.getItem('pokemon-list-cache');
      if (cachedList) {
        const parsed = JSON.parse(cachedList);
        if (this.isCacheValid(parsed.timestamp)) {
          this.listCache.set('pokemon-list', parsed.data);
        }
      }
    } catch (error) {
      console.warn('Failed to load cache from storage:', error);
    }
  }

  /**
   * Save cache to session storage
   */
  private saveCacheToStorage(key: string, data: any): void {
    try {
      const cacheData = {
        data,
        timestamp: Date.now()
      };
      sessionStorage.setItem(key, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to save cache to storage:', error);
    }
  }

  /**
   * Check if cache entry is still valid
   */
  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheExpiry;
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  /**
   * Get Pokemon list with pagination support
   */
  getPokemonList(limit: number = 20, offset: number = 0): Observable<PokemonListResponse> {
    const cacheKey = `pokemon-list-${limit}-${offset}`;
    
    // Check cache first
    const cached = this.listCache.get(cacheKey);
    if (cached) {
      return of(cached);
    }

    this.setLoading(true);
    
    return this.http.get<PokemonListResponse>(`${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`)
      .pipe(
        retry(2),
        map(response => {
          if (!isPokemonListResponse(response)) {
            throw new Error('Invalid response format from Pokemon API');
          }
          
          // Cache the response
          this.listCache.set(cacheKey, response);
          this.saveCacheToStorage(`pokemon-list-cache-${cacheKey}`, response);
          
          return response;
        }),
        catchError(this.handleError.bind(this)),
        delay(100) // Small delay to show loading state
      )
      .pipe(
        map(response => {
          this.setLoading(false);
          return response;
        }),
        catchError(error => {
          this.setLoading(false);
          return throwError(() => error);
        })
      );
  }

  /**
   * Search Pokemon by name from the cached list
   */
  searchPokemon(query: string, limit: number = 20): Observable<PokemonListItem[]> {
    if (!query || query.length < 2) {
      return this.getPokemonList(limit).pipe(
        map(response => response.results)
      );
    }

    return this.getPokemonList(1000).pipe( // Get larger list for searching
      map(response => 
        response.results.filter(pokemon => 
          pokemon.name.toLowerCase().includes(query.toLowerCase())
        ).slice(0, limit)
      )
    );
  }

  /**
   * Get detailed Pokemon information by ID or name
   */
  getPokemonDetails(idOrName: string | number): Observable<Pokemon> {
    const cacheKey = idOrName.toString().toLowerCase();
    
    // Check cache first
    const cached = this.pokemonCache.get(cacheKey);
    if (cached) {
      return of(cached);
    }

    this.setLoading(true);
    
    return this.http.get<Pokemon>(`${this.baseUrl}/pokemon/${idOrName}`)
      .pipe(
        retry(2),
        map(response => {
          if (!isPokemon(response)) {
            throw new Error('Invalid Pokemon data received from API');
          }
          
          // Cache the Pokemon details
          this.pokemonCache.set(cacheKey, response);
          this.pokemonCache.set(response.id.toString(), response);
          this.pokemonCache.set(response.name.toLowerCase(), response);
          
          return response;
        }),
        catchError(this.handleError.bind(this)),
        delay(100)
      )
      .pipe(
        map(response => {
          this.setLoading(false);
          return response;
        }),
        catchError(error => {
          this.setLoading(false);
          return throwError(() => error);
        })
      );
  }

  /**
   * Get multiple Pokemon details efficiently
   */
  getMultiplePokemonDetails(pokemonList: PokemonListItem[]): Observable<Pokemon[]> {
    const requests = pokemonList.map(item => {
      const pokemonId = this.extractIdFromUrl(item.url);
      return this.getPokemonDetails(pokemonId);
    });

    return new Observable(observer => {
      const results: Pokemon[] = [];
      let completed = 0;

      requests.forEach((request, index) => {
        request.subscribe({
          next: (pokemon) => {
            results[index] = pokemon;
            completed++;
            
            if (completed === requests.length) {
              observer.next(results.filter(p => p)); // Filter out any null results
              observer.complete();
            }
          },
          error: (error) => {
            console.warn(`Failed to load Pokemon at index ${index}:`, error);
            completed++;
            
            if (completed === requests.length) {
              observer.next(results.filter(p => p));
              observer.complete();
            }
          }
        });
      });
    });
  }

  /**
   * Extract Pokemon ID from PokéAPI URL
   */
  private extractIdFromUrl(url: string): number {
    const matches = url.match(/\/pokemon\/(\d+)\//);
    return matches ? parseInt(matches[1], 10) : 0;
  }

  /**
   * Clear all caches
   */
  clearCache(): void {
    this.pokemonCache.clear();
    this.listCache.clear();
    
    // Clear session storage
    try {
      const keys = Object.keys(sessionStorage);
      keys.forEach(key => {
        if (key.startsWith('pokemon-')) {
          sessionStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Failed to clear session storage cache:', error);
    }
  }

  /**
   * Get cache statistics for debugging
   */
  getCacheStats(): { pokemonCount: number; listCount: number } {
    return {
      pokemonCount: this.pokemonCache.size,
      listCount: this.listCache.size
    };
  }

  /**
   * Preload popular Pokemon for better performance
   */
  preloadPopularPokemon(): Observable<Pokemon[]> {
    const popularIds = [1, 4, 7, 25, 39, 52, 104, 113, 132, 150]; // Popular Pokemon IDs
    
    return this.getMultiplePokemonDetails(
      popularIds.map(id => ({ 
        name: id.toString(), 
        url: `${this.baseUrl}/pokemon/${id}/` 
      }))
    );
  }

  /**
   * Check if cache needs cleanup based on size
   */
  private cleanupCacheIfNeeded(): void {
    const maxCacheSize = 100;
    
    if (this.pokemonCache.size > maxCacheSize) {
      // Remove oldest entries (simple FIFO cleanup)
      const entries = Array.from(this.pokemonCache.entries());
      const toRemove = entries.slice(0, entries.length - maxCacheSize);
      
      toRemove.forEach(([key]) => {
        this.pokemonCache.delete(key);
      });
    }
  }
}