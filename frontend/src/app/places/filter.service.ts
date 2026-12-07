import { Injectable, signal } from '@angular/core';
import type { Category, Place } from '../models/place';

/** Category filter shared by the list and the map: filtered-out places are hidden from both. */
@Injectable({ providedIn: 'root' })
export class FilterService {
  readonly category = signal<Category | null>(null);

  set(category: Category | null): void {
    this.category.set(category);
  }

  matches(place: Place): boolean {
    const wanted = this.category();
    return wanted === null || place.category === wanted;
  }
}
