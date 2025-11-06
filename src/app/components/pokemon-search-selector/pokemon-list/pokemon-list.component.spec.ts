import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { PokemonListComponent } from './pokemon-list.component';
import { Pokemon } from '../models/pokemon.interface';

describe('PokemonListComponent', () => {
  let component: PokemonListComponent;
  let fixture: ComponentFixture<PokemonListComponent>;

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
    await TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), PokemonListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit pokemon click event', () => {
    spyOn(component.pokemonClick, 'emit');
    
    component.onPokemonClick(mockPokemon);
    
    expect(component.pokemonClick.emit).toHaveBeenCalledWith(mockPokemon);
  });

  it('should emit load more event', () => {
    spyOn(component.loadMore, 'emit');
    
    const mockEvent = {
      target: { complete: jasmine.createSpy('complete') }
    };
    
    component.onLoadMore(mockEvent);
    
    expect(component.loadMore.emit).toHaveBeenCalled();
    expect(mockEvent.target.complete).toHaveBeenCalled();
  });

  it('should emit retry event', () => {
    spyOn(component.retry, 'emit');
    
    component.onRetry();
    
    expect(component.retry.emit).toHaveBeenCalled();
  });

  it('should track pokemon by id', () => {
    const result = component.trackByPokemon(0, mockPokemon);
    expect(result).toBe(1);
  });

  it('should get pokemon image with fallback', () => {
    const imageUrl = component.getPokemonImage(mockPokemon);
    expect(imageUrl).toBe('test-artwork.png');
    
    const pokemonWithoutArtwork = {
      ...mockPokemon,
      sprites: {
        front_default: 'test-image.png',
        other: {
          'official-artwork': {
            front_default: ''
          }
        }
      }
    };
    
    const fallbackUrl = component.getPokemonImage(pokemonWithoutArtwork);
    expect(fallbackUrl).toBe('test-image.png');
  });

  it('should handle image error', () => {
    const mockEvent = {
      target: { src: '' }
    };
    
    component.onImageError(mockEvent);
    
    expect(mockEvent.target.src).toBe('assets/images/pokemon-placeholder.png');
  });

  it('should display loading state', () => {
    component.loading = true;
    component.pokemonList = [];
    fixture.detectChanges();
    
    const loadingElement = fixture.nativeElement.querySelector('.loading-container');
    expect(loadingElement).toBeTruthy();
  });

  it('should display error state', () => {
    component.error = 'Test error';
    component.pokemonList = [];
    fixture.detectChanges();
    
    const errorElement = fixture.nativeElement.querySelector('.error-container');
    expect(errorElement).toBeTruthy();
  });

  it('should display empty state', () => {
    component.loading = false;
    component.error = null;
    component.pokemonList = [];
    fixture.detectChanges();
    
    const emptyElement = fixture.nativeElement.querySelector('.empty-container');
    expect(emptyElement).toBeTruthy();
  });
});