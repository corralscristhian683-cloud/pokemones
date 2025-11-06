# 🔍 Pokemon Search Selector

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Angular](https://img.shields.io/badge/Angular-17+-red.svg)](https://angular.io/)
[![Ionic](https://img.shields.io/badge/Ionic-7+-blue.svg)](https://ionicframework.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://www.typescriptlang.org/)

Un componente Angular standalone completo para buscar y seleccionar Pokémon utilizando la PokéAPI. Desarrollado con Ionic Angular y TypeScript.

![Pokemon Search Demo](https://via.placeholder.com/800x400/667eea/ffffff?text=Pokemon+Search+Selector+Demo)

## ✨ Características

- 🔍 **Búsqueda en tiempo real** con debouncing
- 📱 **Diseño responsivo** para móvil y desktop  
- ♾️ **Scroll infinito** para cargar más Pokémon
- 🎨 **UI moderna** con Ionic Components
- 💾 **Caché inteligente** para mejor rendimiento
- 🔄 **Manejo de errores** robusto
- 🧪 **Completamente testeado** con unit tests
- 🎯 **TypeScript** con tipado completo
- 🔧 **Componente standalone** - fácil de integrar

## 🎮 Demo en Vivo

[Ver Demo](https://tu-usuario.github.io/pokemon-search-selector) | [Documentación](./src/app/components/pokemon-search-selector/README.md)

## 📦 Instalación

### Prerrequisitos

- Node.js (v18 o superior)
- npm o yarn
- Angular CLI (v17 o superior)
- Ionic CLI (opcional, para desarrollo)

### Pasos de instalación

1. **Instalar dependencias**
```bash
npm install
```

2. **Instalar Angular CLI (si no lo tienes)**
```bash
npm install -g @angular/cli
```

3. **Ejecutar la aplicación**
```bash
# Comando principal con Ionic (Recomendado)
npm start

# O directamente
ionic serve

# Comando alternativo Angular
ng serve
```

4. **Abrir en el navegador**
```bash
http://localhost:4200
```

## 🎯 Uso Rápido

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

### Configuración básica

```typescript
// En tu componente
export class MyComponent {
  // Manejar selección de Pokemon
  onPokemonSelected(pokemon: Pokemon) {
    console.log('Pokemon seleccionado:', pokemon.name);
    // Tu lógica aquí
  }
}
```

## 🔧 API del Componente

### Inputs

| Propiedad | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `initialPokemonCount` | `number` | `20` | Número inicial de Pokémon a cargar |
| `enableInfiniteScroll` | `boolean` | `true` | Habilitar scroll infinito |

### Outputs

| Evento | Tipo | Descripción |
|--------|------|-------------|
| `pokemonSelected` | `EventEmitter<Pokemon>` | Se emite cuando se selecciona un Pokémon |

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests con coverage
ng test --code-coverage

# Tests específicos del componente
ng test --include="**/pokemon-search-selector/**/*.spec.ts"
```

## 🏗️ Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   └── pokemon-search-selector/
│   │       ├── pokemon-search-selector.component.ts
│   │       ├── pokemon-search/
│   │       ├── pokemon-list/
│   │       ├── pokemon-detail/
│   │       ├── services/
│   │       ├── models/
│   │       └── README.md
│   ├── pages/
│   │   └── pokemon-demo/
│   ├── app.component.ts
│   └── app.routes.ts
├── assets/
├── global.scss
├── index.html
└── main.ts
```

## 🎨 Personalización

### Estilos CSS

```css
app-pokemon-search-selector {
  --pokemon-primary-color: #3880ff;
  --pokemon-card-border-radius: 12px;
  --pokemon-card-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
```

### Configuración del servicio

```typescript
// El servicio incluye configuración de caché
const pokemonService = new PokemonService(httpClient);

// Limpiar caché
pokemonService.clearCache();

// Estadísticas de caché
const stats = pokemonService.getCacheStats();
```

## 🌐 API Externa

Este componente utiliza la [PokéAPI](https://pokeapi.co/) gratuita:
- **Base URL**: `https://pokeapi.co/api/v2`
- **Lista de Pokémon**: `/pokemon?limit={limit}&offset={offset}`
- **Detalles**: `/pokemon/{id-or-name}`

## 🔧 Desarrollo

### Comandos útiles

```bash
# Desarrollo
npm start

# Build de producción
npm run build

# Linting
npm run lint

# Tests
npm test

# Tests con watch
npm run test:watch
```

### Estructura de desarrollo

1. **Componentes**: Cada componente es standalone
2. **Servicios**: Inyección de dependencias con `providedIn: 'root'`
3. **Modelos**: Interfaces TypeScript completas
4. **Tests**: Unit tests para cada componente y servicio

## 📱 Compatibilidad

- **Angular**: 17+
- **Ionic**: 7+
- **Navegadores**: Chrome, Firefox, Safari, Edge
- **Móviles**: iOS Safari, Android Chrome
- **Node.js**: 18+

## 🐛 Troubleshooting

### Problemas comunes

**Error: Cannot find module '@ionic/angular'**
```bash
npm install @ionic/angular
```

**Error: PokéAPI no responde**
- Verificar conexión a internet
- La API puede estar temporalmente no disponible

**Imágenes no cargan**
- Las imágenes tienen fallback automático
- Verificar que existe `assets/images/pokemon-placeholder.png`

### Debug

```typescript
// Habilitar logs detallados
localStorage.setItem('pokemon-debug', 'true');

// Ver estadísticas de caché
console.log(pokemonService.getCacheStats());
```

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles.

## 🤝 Contribuir

1. Fork el proyecto
2. Crear rama para feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📞 Soporte

- **Documentación**: Ver `src/app/components/pokemon-search-selector/README.md`
- **Issues**: Crear issue en el repositorio
- **Demo**: Ejecutar `npm start` y navegar a `/home`

## 🙏 Créditos

- **PokéAPI**: https://pokeapi.co/ - API gratuita de Pokémon
- **Ionic Framework**: https://ionicframework.com/
- **Angular**: https://angular.io/
##
 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor lee [CONTRIBUTING.md](CONTRIBUTING.md) para más detalles.

1. Fork el proyecto
2. Crea tu rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 🌟 Agradecimientos

- [PokéAPI](https://pokeapi.co/) - API gratuita de Pokémon
- [Ionic Framework](https://ionicframework.com/) - UI Components
- [Angular](https://angular.io/) - Framework base

## 📊 Estadísticas del Proyecto

![GitHub stars](https://img.shields.io/github/stars/tu-usuario/pokemon-search-selector?style=social)
![GitHub forks](https://img.shields.io/github/forks/tu-usuario/pokemon-search-selector?style=social)
![GitHub issues](https://img.shields.io/github/issues/tu-usuario/pokemon-search-selector)
![GitHub pull requests](https://img.shields.io/github/issues-pr/tu-usuario/pokemon-search-selector)

---

⭐ ¡Dale una estrella si te gustó el proyecto! ⭐