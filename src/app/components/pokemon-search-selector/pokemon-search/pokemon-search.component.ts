import { Component, EventEmitter, Output, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-pokemon-search',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  template: `
    <ion-searchbar
      [value]="searchTerm"
      (ionInput)="onSearchInput($event)"
      (ionClear)="onClearSearch()"
      [placeholder]="placeholder"
      [showClearButton]="'focus'"
      [debounce]="300"
      class="pokemon-searchbar">
    </ion-searchbar>
  `,
  styles: [`
    .pokemon-searchbar {
      --background: var(--ion-color-light);
      --border-radius: 12px;
      --box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin: 16px;
    }
    
    .pokemon-searchbar ion-searchbar {
      --placeholder-color: var(--ion-color-medium);
      --icon-color: var(--ion-color-primary);
    }
  `]
})
export class PokemonSearchComponent implements OnInit, OnDestroy {
  @Input() placeholder: string = 'Search Pokemon...';
  @Input() searchTerm: string = '';
  @Input() debounceTime: number = 300;
  
  @Output() searchQuery = new EventEmitter<string>();

  private searchSubject = new Subject<string>();
  private subscription: Subscription = new Subscription();

  ngOnInit(): void {
    // Set up debounced search
    this.subscription.add(
      this.searchSubject.pipe(
        debounceTime(this.debounceTime),
        distinctUntilChanged()
      ).subscribe(query => {
        this.searchQuery.emit(query);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onSearchInput(event: any): void {
    const query = event.target.value?.toLowerCase().trim() || '';
    this.searchTerm = query;
    
    // Validate search term
    if (this.isValidSearchTerm(query)) {
      this.searchSubject.next(query);
    } else if (query.length === 0) {
      // Immediately emit empty query for clearing
      this.searchQuery.emit('');
    }
  }

  onClearSearch(): void {
    this.searchTerm = '';
    this.searchQuery.emit('');
  }

  private isValidSearchTerm(query: string): boolean {
    // Allow empty queries and queries with 2+ characters
    return query.length === 0 || query.length >= 2;
  }
}