import { Injectable, computed, signal } from '@angular/core';

export type ThemePreference = 'auto' | 'day' | 'night';
export type Theme = 'day' | 'night';

const STORAGE_KEY = 'brasov-map-theme';

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'day' || stored === 'night' || stored === 'auto') return stored;
  } catch {
    /* storage unavailable */
  }
  return 'auto';
}

/** Day and night themes. `auto` follows the system and updates live. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly dark =
    typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  private readonly systemDark = signal(this.dark?.matches ?? false);

  readonly preference = signal<ThemePreference>(readPreference());
  readonly theme = computed<Theme>(() => {
    const pref = this.preference();
    if (pref === 'auto') return this.systemDark() ? 'night' : 'day';
    return pref;
  });

  constructor() {
    this.dark?.addEventListener('change', (event) => this.systemDark.set(event.matches));
    this.apply(this.preference());
  }

  /** Applies the preference to the document immediately, so readers of the CSS tokens see it at once. */
  set(preference: ThemePreference): void {
    this.preference.set(preference);
    this.apply(preference);
  }

  private apply(pref: ThemePreference): void {
    const root = document.documentElement;
    if (pref === 'auto') delete root.dataset['theme'];
    else root.dataset['theme'] = pref;
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      /* storage unavailable */
    }
  }
}
