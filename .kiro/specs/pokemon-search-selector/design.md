# Design Document

## Overview

El buscador y selector de Pokémon será implementado como un componente Angular standalone que integra con la PokéAPI para proporcionar una experiencia de búsqueda y selección fluida. El componente utilizará Ionic para los elementos de UI y seguirá las mejores prácticas de Angular para componentes standalone.

## Architecture

### Component Structure
```
PokemonSearchSelectorComponent (Standalone)
├── PokemonSearchComponent (Child)
├── PokemonListComponent (Child)
└── PokemonDetailComponent (Child)
```

### Service Layer
```
PokemonService
├── searchPokemon()
├── getPokemonList()
├── getPokemonDetails()
└── Cache Management
```

### Data Flow
1. Usuario interactúa con el componente de búsqueda
2. PokemonService realiza llamadas a PokéAPI
3. Datos se procesan y almacenan en caché local
4. UI se actualiza reactivamente con los resultados

## Components and Interfaces

### PokemonSearchSelectorComponent
**Responsabilidades:**
- Componente principal que orquesta la funcionalidad
- Maneja el estado global del componente
- Coordina la comunicación entre componentes hijos

**Inputs:**
- `initialPokemonCount?: number` - Número inicial de Pokémon a cargar (default: 20)
- `enableInfiniteScroll?: boolean` - Habilitar scroll infinito (default: true)

**Outputs:**
- `pokemonSelected: EventEmitter<Pokemon>` - Emite cuando se selecciona un Pokémon

### PokemonSearchComponent
**Responsabilidades:**
- Maneja la entrada de búsqueda del usuario
- Implementa debounce para optimizar las búsquedas
- Emite eventos de búsqueda

**Outputs:**
- `searchQuery: EventEmitter<string>` - Emite el término de búsqueda

### PokemonListComponent
**Responsabilidades:**
- Muestra la lista de Pokémon en formato de tarjetas
- Implementa scroll infinito para paginación
- Maneja estados de carga y error

**Inputs:**
- `pokemonList: Pokemon[]` - Lista de Pokémon a mostrar
- `loading: boolean` - Estado de carga
- `hasMore: boolean` - Indica si hay más Pokémon para cargar

**Outputs:**
- `pokemonClick: EventEmitter<Pokemon>` - Emite cuando se hace clic en un Pokémon
- `loadMore: EventEmitter<void>` - Emite cuando se necesita cargar más Pokémon

### PokemonDetailComponent
**Responsabilidades:**
- Muestra información detallada del Pokémon seleccionado
- Presenta estadísticas, tipos, habilidades, etc.
- Maneja la visualización de imágenes

**Inputs:**
- `pokemon: Pokemon | null` - Pokémon seleccionado
- `visible: boolean` - Controla la visibilidad del modal/detalle

**Outputs:**
- `close: EventEmitter<void>` - Emite cuando se cierra el detalle

## Data Models

### Pokemon Interface
```typescript
interface Pokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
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

interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: {
    name: string;
    url: string;
  };
}

interface PokemonAbility {
  ability: {
    name: string;
    url: string;
  };
  is_hidden: boolean;
  slot: number;
}
```

### PokemonListItem Interface
```typescript
interface PokemonListItem {
  name: string;
  url: string;
}

interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
}
```

### Search State Interface
```typescript
interface SearchState {
  query: string;
  results: Pokemon[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  offset: number;
}
```

## API Integration

### PokéAPI Endpoints
- **Lista de Pokémon:** `GET https://pokeapi.co/api/v2/pokemon?limit={limit}&offset={offset}`
- **Detalles de Pokémon:** `GET https://pokeapi.co/api/v2/pokemon/{id-or-name}`
- **Búsqueda:** Se implementará filtrando la lista local por nombre

### Caching Strategy
- **Memory Cache:** Almacenar Pokémon ya consultados en un Map
- **Session Storage:** Persistir lista básica durante la sesión
- **Cache Invalidation:** Limpiar caché después de 1 hora

### HTTP Interceptor
Implementar interceptor para:
- Manejo centralizado de errores
- Logging de requests
- Retry automático en caso de fallos temporales

## Error Handling

### Error Types
1. **Network Errors:** Problemas de conectividad
2. **API Errors:** Respuestas 4xx/5xx de la API
3. **Parsing Errors:** Problemas al procesar respuestas JSON
4. **Not Found Errors:** Pokémon no encontrado

### Error Display Strategy
- **Toast Messages:** Para errores temporales/recuperables
- **Inline Messages:** Para estados de "no encontrado"
- **Retry Buttons:** Para errores de red
- **Fallback Content:** Placeholder cuando fallan las imágenes

### Error Recovery
- Implementar retry automático con backoff exponencial
- Mantener último estado válido en caso de error
- Proporcionar opciones de recuperación manual

## Testing Strategy

### Unit Tests
- **Components:** Testear inputs, outputs y lógica de presentación
- **Services:** Testear llamadas HTTP y manejo de caché
- **Pipes:** Testear transformaciones de datos
- **Utilities:** Testear funciones helper

### Integration Tests
- **Component Integration:** Testear comunicación entre componentes padre e hijos
- **Service Integration:** Testear integración con PokéAPI
- **Error Scenarios:** Testear manejo de errores end-to-end

### E2E Tests
- **Search Flow:** Buscar y seleccionar un Pokémon
- **Infinite Scroll:** Cargar más Pokémon al hacer scroll
- **Error Handling:** Simular errores de red y verificar recuperación
- **Responsive Design:** Testear en diferentes tamaños de pantalla

### Test Data
- **Mock API Responses:** Crear mocks de respuestas de PokéAPI
- **Test Fixtures:** Datos de prueba para diferentes escenarios
- **Error Scenarios:** Mocks para diferentes tipos de errores

## Performance Considerations

### Optimization Strategies
- **Virtual Scrolling:** Para listas grandes de Pokémon
- **Image Lazy Loading:** Cargar imágenes solo cuando sean visibles
- **Debounced Search:** Evitar búsquedas excesivas
- **OnPush Change Detection:** Optimizar detección de cambios

### Memory Management
- **Component Cleanup:** Unsubscribe de observables en ngOnDestroy
- **Cache Limits:** Limitar tamaño del caché en memoria
- **Image Optimization:** Usar tamaños apropiados de imágenes

### Bundle Size
- **Tree Shaking:** Importar solo funcionalidades necesarias
- **Lazy Loading:** Cargar componente bajo demanda si es posible
- **Minimal Dependencies:** Usar solo dependencias esenciales