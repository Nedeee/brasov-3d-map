import { Injectable, signal } from '@angular/core';

/** Reads `prefers-reduced-motion` live: changing the OS setting takes effect without a reload. */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly query =
    typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  readonly reduced = signal(this.query?.matches ?? false);

  constructor() {
    this.query?.addEventListener('change', (event) => this.reduced.set(event.matches));
  }

  /** A movement duration: zero when the user asked for reduced motion. */
  ms(value: number): number {
    return this.reduced() ? 0 : value;
  }
}
