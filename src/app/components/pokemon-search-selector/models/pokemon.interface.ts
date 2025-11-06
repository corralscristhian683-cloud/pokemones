// Core Pokemon interfaces and types

export interface Pokemon {
  id: number;
  name: string;
  sprites: PokemonSprites;
  types: PokemonType[];
  stats: PokemonStat[];
  abilities: PokemonAbility[];
  height: number;
  weight: number;
  species: {
    name: string;
    url: string;
  };
}

export interface PokemonSprites {
  front_default: string;
  other: {
    'official-artwork': {
      front_default: string;
    };
  };
}

export interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: {
    name: string;
    url: string;
  };
}

export interface PokemonAbility {
  ability: {
    name: string;
    url: string;
  };
  is_hidden: boolean;
  slot: number;
}

export interface PokemonListItem {
  name: string;
  url: string;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
}

export interface SearchState {
  query: string;
  results: Pokemon[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  offset: number;
}

// Type guards for runtime type checking
export function isPokemon(obj: any): obj is Pokemon {
  return obj && 
    typeof obj.id === 'number' &&
    typeof obj.name === 'string' &&
    obj.sprites &&
    Array.isArray(obj.types) &&
    Array.isArray(obj.stats) &&
    Array.isArray(obj.abilities);
}

export function isPokemonListResponse(obj: any): obj is PokemonListResponse {
  return obj &&
    typeof obj.count === 'number' &&
    Array.isArray(obj.results);
}