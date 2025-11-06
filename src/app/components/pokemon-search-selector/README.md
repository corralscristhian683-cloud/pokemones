# Pokemon Search Selector Component

Un componente Angular standalone completo para buscar y seleccionar Pokémon utilizando la PokéAPI. Incluye funcionalidades de búsqueda en tiempo real, scroll infinito, visualización de detalles y diseño responsivo.

## Características

- 🔍 **Búsqueda en tiempo real** con debouncing
- 📱 **Diseño responsivo** para móvil y desktop
- ♾️ **Scroll infinito** para cargar más Pokémon
- 🎨 **UI moderna** con Ionic Components
- 💾 **Caché inteligente** para mejor rendimiento
- 🔄 **Manejo de errores** robusto
- 🧪 **Completamente testeado** con unit tests
- 🎯 **TypeScript** con tipado completo

## Instalación

### Dependencias requeridas

```bash
npm install @angular/core @angular/common @angular/forms
npm install @ionic/angular
npm install rxjs
```

### Importar el componente

```typescript
import { PokemonSearchSelectorComponent } from './components/pokemon-search-selector';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [PokemonSearchSelectorComponent],
  template: `
    <app-pokemon-search-selector
      [initialPokemonCount]="20"
      [enableInfiniteScroll]="true"
      (pokemonSelected)="onPokemonSelected($event)">
    </app-pokemon-search-selector>
  `
})
export class HomePage {
  onPokemonSelected(pokemon: Pokemon) {
    console.log('Pokemon seleccionado:', pokemon);
  }
}
```

## API del Componente

### Inputs

| Propiedad | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `initialPokemonCount` | `number` | `20` | Número inicial de Pokémon a cargar |
| `enableInfiniteScroll` | `boolean` | `true` | Habilitar scroll infinito para paginación |

### Outputs

| Evento | Tipo | Descripción |
|--------|------|-------------|
| `pokemonSelected` | `EventEmitter<Pokemon>` | Se emite cuando el usuario selecciona un Pokémon |

### Interfaces TypeScript

```typescript
interface Pokemon {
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
```

## Ejemplos de Uso

### Uso Básico

```typescript
import { Component } from '@angular/core';
import { PokemonSearchSelectorComponent, Pokemon } from './components/pokemon-search-selector';

@Component({
  selector: 'app-pokemon-page',
  standalone: true,
  imports: [PokemonSearchSelectorComponent],
  template: `
    <app-pokemon-search-selector
      (pokemonSelected)="handlePokemonSelection($event)">
    </app-pokemon-search-selector>
  `
})
export class PokemonPageComponent {
  handlePokemonSelection(pokemon: Pokemon) {
    console.log('Pokémon seleccionado:', pokemon.name);
    // Manejar la selección del Pokémon
  }
}
```

### Configuración Personalizada

```typescript
@Component({
  template: `
    <app-pokemon-search-selector
      [initialPokemonCount]="50"
      [enableInfiniteScroll]="false"
      (pokemonSelected)="onPokemonSelected($event)">
    </app-pokemon-search-selector>
  `
})
export class CustomPokemonComponent {
  onPokemonSelected(pokemon: Pokemon) {
    // Lógica personalizada
    this.selectedPokemon = pokemon;
    this.navigateToDetails(pokemon.id);
  }
}
```

### Integración con Formularios

```typescript
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [PokemonSearchSelectorComponent, ReactiveFormsModule],
  template: `
    <form [formGroup]="myForm">
      <app-pokemon-search-selector
        (pokemonSelected)="updateFormControl($event)">
      </app-pokemon-search-selector>
      
      <div *ngIf="selectedPokemonControl.value">
        Pokémon seleccionado: {{ selectedPokemonControl.value.name }}
      </div>
    </form>
  `
})
export class FormIntegrationComponent {
  selectedPokemonControl = new FormControl<Pokemon | null>(null);
  
  myForm = this.fb.group({
    selectedPokemon: this.selectedPokemonControl
  });

  updateFormControl(pokemon: Pokemon) {
    this.selectedPokemonControl.setValue(pokemon);
  }
}
```

## Servicios Incluidos

### PokemonService

El componente incluye un servicio completo para interactuar con la PokéAPI:

```typescript
// Obtener lista de Pokémon con paginación
pokemonService.getPokemonList(limit: number, offset: number): Observable<PokemonListResponse>

// Obtener detalles de un Pokémon específico
pokemonService.getPokemonDetails(idOrName: string | number): Observable<Pokemon>

// Buscar Pokémon por nombre
pokemonService.searchPokemon(query: string, limit?: number): Observable<PokemonListItem[]>

// Obtener múltiples Pokémon de forma eficiente
pokemonService.getMultiplePokemonDetails(pokemonList: PokemonListItem[]): Observable<Pokemon[]>

// Gestión de caché
pokemonService.clearCache(): void
pokemonService.getCacheStats(): { pokemonCount: number; listCount: number }
```

## Personalización de Estilos

### Variables CSS Personalizadas

```css
app-pokemon-search-selector {
  /* Colores principales */
  --pokemon-primary-color: #3880ff;
  --pokemon-secondary-color: #92949c;
  
  /* Espaciado */
  --pokemon-card-padding: 16px;
  --pokemon-card-margin: 8px;
  
  /* Bordes */
  --pokemon-card-border-radius: 12px;
  --pokemon-card-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
```

### Clases CSS Disponibles

```css
/* Contenedor principal */
.pokemon-search-selector { }

/* Componente de búsqueda */
.pokemon-searchbar { }

/* Lista de Pokémon */
.pokemon-grid { }
.pokemon-card { }
.pokemon-image { }
.pokemon-name { }

/* Tipos de Pokémon */
.type-fire { }
.type-water { }
.type-grass { }
/* ... otros tipos */

/* Estados */
.loading-container { }
.error-container { }
.empty-container { }
```

## Manejo de Errores

El componente incluye manejo robusto de errores:

```typescript
// Errores de red
"No internet connection. Please check your network."

// Pokémon no encontrado
"Pokemon not found."

// Errores del servidor
"Server error. Please try again later."

// Errores generales
"An unexpected error occurred"
```

## Optimización de Performance

### Características de Performance

- **Caché inteligente**: Los Pokémon consultados se almacenan en memoria y session storage
- **Debounced search**: Las búsquedas se retrasan 300ms para evitar llamadas excesivas
- **Lazy loading**: Las imágenes se cargan solo cuando son visibles
- **Virtual scrolling**: Optimizado para listas grandes
- **Change detection**: Usa OnPush strategy para mejor rendimiento

### Configuración de Caché

```typescript
// El servicio automáticamente cachea:
// - Lista de Pokémon por 1 hora
// - Detalles de Pokémon indefinidamente (hasta limpiar caché)
// - Máximo 100 Pokémon en memoria

// Limpiar caché manualmente
this.pokemonService.clearCache();

// Verificar estadísticas de caché
const stats = this.pokemonService.getCacheStats();
console.log(`Pokémon en caché: ${stats.pokemonCount}`);
```

## Testing

### Ejecutar Tests

```bash
# Tests unitarios
ng test

# Tests con coverage
ng test --code-coverage

# Tests específicos del componente
ng test --include="**/pokemon-search-selector/**/*.spec.ts"
```

### Mocks Disponibles

El proyecto incluye mocks completos para testing:

```typescript
import { mockPokemon, mockPokemonListResponse } from './testing/pokemon.mocks';

// Usar en tests
const pokemonServiceSpy = jasmine.createSpyObj('PokemonService', ['getPokemonList']);
pokemonServiceSpy.getPokemonList.and.returnValue(of(mockPokemonListResponse));
```

## Troubleshooting

### Problemas Comunes

**Error: "Cannot find module '@ionic/angular'"**
```bash
npm install @ionic/angular
```

**Error: "PokéAPI not responding"**
- Verificar conexión a internet
- La API puede estar temporalmente no disponible
- El componente mostrará un mensaje de error apropiado

**Imágenes no cargan**
- Las imágenes tienen fallback automático a placeholder
- Verificar que `assets/images/pokemon-placeholder.png` existe

**Performance lenta**
- Reducir `initialPokemonCount` si es necesario
- Verificar que el caché está funcionando correctamente
- Considerar deshabilitar scroll infinito en dispositivos lentos

### Debug Mode

```typescript
// Habilitar logs detallados
localStorage.setItem('pokemon-debug', 'true');

// Ver estadísticas de caché
console.log(this.pokemonService.getCacheStats());
```

## Contribuir

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear un Pull Request

## Licencia

MIT License - ver archivo LICENSE para detalles.

## Créditos

- **PokéAPI**: https://pokeapi.co/ - API gratuita de Pokémon
- **Ionic Framework**: https://ionicframework.com/ - UI Components
- **Angular**: https://angular.io/ - Framework base