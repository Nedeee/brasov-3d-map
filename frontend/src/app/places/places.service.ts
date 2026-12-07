import { Injectable, signal } from '@angular/core';
import { API_BASE } from '../config';
import { CATEGORIES, type Place } from '../models/place';

export type LoadState = 'loading' | 'ready' | 'error';

function isPlace(value: unknown): value is Place {
  const p = value as Place;
  return (
    !!p &&
    typeof p.slug === 'string' &&
    CATEGORIES.includes(p.category) &&
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    typeof p.name?.en === 'string' &&
    typeof p.name?.ro === 'string'
  );
}

/** Loads the (fixed) dataset once; `load()` retries. */
@Injectable({ providedIn: 'root' })
export class PlacesService {
  readonly places = signal<Place[]>([]);
  readonly state = signal<LoadState>('loading');

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const response = await fetch(`${API_BASE}/places/`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = (await response.json()) as { places?: unknown };
      if (!Array.isArray(body.places) || !body.places.every(isPlace))
        throw new Error('Unexpected response');
      this.places.set(body.places);
      this.state.set('ready');
    } catch {
      this.state.set('error');
    }
  }
}
