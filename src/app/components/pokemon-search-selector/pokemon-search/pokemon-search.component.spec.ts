import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { PokemonSearchComponent } from './pokemon-search.component';

describe('PokemonSearchComponent', () => {
  let component: PokemonSearchComponent;
  let fixture: ComponentFixture<PokemonSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), PokemonSearchComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit search query on input', () => {
    spyOn(component.searchQuery, 'emit');
    
    const mockEvent = {
      target: { value: 'pikachu' }
    };
    
    component.onSearchInput(mockEvent);
    
    expect(component.searchTerm).toBe('pikachu');
    expect(component.searchQuery.emit).toHaveBeenCalledWith('pikachu');
  });

  it('should emit empty string on clear', () => {
    spyOn(component.searchQuery, 'emit');
    
    component.searchTerm = 'test';
    component.onClearSearch();
    
    expect(component.searchTerm).toBe('');
    expect(component.searchQuery.emit).toHaveBeenCalledWith('');
  });

  it('should handle empty input', () => {
    spyOn(component.searchQuery, 'emit');
    
    const mockEvent = {
      target: { value: '' }
    };
    
    component.onSearchInput(mockEvent);
    
    expect(component.searchTerm).toBe('');
    expect(component.searchQuery.emit).toHaveBeenCalledWith('');
  });

  it('should trim and lowercase input', () => {
    spyOn(component.searchQuery, 'emit');
    
    const mockEvent = {
      target: { value: '  PIKACHU  ' }
    };
    
    component.onSearchInput(mockEvent);
    
    expect(component.searchTerm).toBe('pikachu');
    expect(component.searchQuery.emit).toHaveBeenCalledWith('pikachu');
  });

  it('should validate search terms correctly', () => {
    expect(component['isValidSearchTerm']('')).toBe(true);
    expect(component['isValidSearchTerm']('a')).toBe(false);
    expect(component['isValidSearchTerm']('ab')).toBe(true);
    expect(component['isValidSearchTerm']('pikachu')).toBe(true);
  });
});