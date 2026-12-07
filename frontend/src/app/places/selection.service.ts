import { Injectable, signal } from '@angular/core';

/** The selected place, shared by the map pins and (later) the accessible list. */
@Injectable({ providedIn: 'root' })
export class SelectionService {
  readonly selected = signal<string | null>(null);

  select(slug: string): void {
    this.selected.set(slug);
  }

  clear(): void {
    this.selected.set(null);
  }
}
