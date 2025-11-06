import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { PokemonDetailComponent } from './pokemon-detail.component';
import { Pokemon } from '../models/pokemon.interface';

describe('PokemonDetailComponent', () => {
  let component: PokemonDetailComponent;
  let fixture: ComponentFixture<PokemonDetailComponent>;

  const mockPokemon: Pokemon = {
    id: 25,
    name: 'pikachu',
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
        type: { name: 'electric', url: 'test-url' }
      }
    ],
    stats: [
      {
        base_stat: 35,
        effort: 0,
        stat: { name: 'hp', url: 'test-url' }
      },
      {
        base_stat: 55,
        effort: 0,
        stat: { name: 'attack', url: 'test-url' }
      }
    ],
    abilities: [
      {
        ability: { name: 'static', url: 'test-url' },
        is_hidden: false,
        slot: 1
      },
      {
        ability: { name: 'lightning-rod', url: 'test-url' },
        is_hidden: true,
        slot: 3
      }
    ],
    height: 4,
    weight: 60,
    species: { name: 'pikachu', url: 'test-url' }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), PokemonDetailComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event', () => {
    spyOn(component.close, 'emit');
    
    component.onClose();
    
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should get pokemon image with fallback', () => {
    const imageUrl = component.getPokemonImage(mockPokemon);
    expect(imageUrl).toBe('test-artwork.png');
  });

  it('should handle image error', () => {
    const mockEvent = {
      target: { src: '' }
    };
    
    component.onImageError(mockEvent);
    
    expect(mockEvent.target.src).toBe('assets/images/pokemon-placeholder.png');
  });

  it('should format height correctly', () => {
    const height = component.formatHeight(4);
    expect(height).toBe('0.4 m');
  });

  it('should format weight correctly', () => {
    const weight = component.formatWeight(60);
    expect(weight).toBe('6 kg');
  });

  it('should format stat names correctly', () => {
    expect(component.formatStatName('hp')).toBe('HP');
    expect(component.formatStatName('attack')).toBe('Attack');
    expect(component.formatStatName('defense')).toBe('Defense');
    expect(component.formatStatName('special-attack')).toBe('Sp. Attack');
    expect(component.formatStatName('special-defense')).toBe('Sp. Defense');
    expect(component.formatStatName('speed')).toBe('Speed');
    expect(component.formatStatName('unknown-stat')).toBe('unknown-stat');
  });

  it('should calculate stat percentage correctly', () => {
    expect(component.getStatPercentage(100)).toBe(50); // 100/200 * 100 = 50%
    expect(component.getStatPercentage(200)).toBe(100); // 200/200 * 100 = 100%
    expect(component.getStatPercentage(250)).toBe(100); // Capped at 100%
  });

  it('should get correct stat class', () => {
    expect(component.getStatClass('hp')).toBe('stat-hp');
    expect(component.getStatClass('attack')).toBe('stat-attack');
    expect(component.getStatClass('defense')).toBe('stat-defense');
    expect(component.getStatClass('special-attack')).toBe('stat-special-attack');
    expect(component.getStatClass('special-defense')).toBe('stat-special-defense');
    expect(component.getStatClass('speed')).toBe('stat-speed');
    expect(component.getStatClass('unknown')).toBe('stat-hp'); // Default fallback
  });

  it('should display pokemon details when visible', () => {
    component.pokemon = mockPokemon;
    component.visible = true;
    fixture.detectChanges();
    
    const modal = fixture.nativeElement.querySelector('ion-modal');
    expect(modal).toBeTruthy();
    expect(modal.getAttribute('ng-reflect-is-open')).toBe('true');
  });

  it('should display pokemon name and id in title', () => {
    component.pokemon = mockPokemon;
    component.visible = true;
    fixture.detectChanges();
    
    const title = fixture.nativeElement.querySelector('ion-title');
    expect(title.textContent).toContain('Pikachu');
    expect(title.textContent).toContain('#025');
  });
});