import { Injectable, signal } from '@angular/core';

/** The selected place, shared by the map pins and the accessible list. */
@Injectable({ providedIn: 'root' })
export class SelectionService {
  readonly selected = signal<string | null>(null);

  /** The control that opened the popup, so focus can go back to it when the popup closes. */
  origin: HTMLElement | null = null;

  select(slug: string, origin: HTMLElement | null = null): void {
    this.origin = origin;
    this.selected.set(slug);
  }

  clear(): void {
    this.selected.set(null);
  }
}
