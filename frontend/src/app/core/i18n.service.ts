import { Injectable, effect, signal } from '@angular/core';
import type { Category, Lang } from '../models/place';
import { TRANSLATIONS, type TranslationKey } from './translations';

const STORAGE_KEY = 'brasov-map-lang';

function initialLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'ro') return stored;
  } catch {
    /* storage unavailable */
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ro')
    ? 'ro'
    : 'en';
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(initialLang());

  constructor() {
    effect(() => {
      const lang = this.lang();
      document.documentElement.lang = lang;
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        /* storage unavailable */
      }
    });
  }

  t(key: TranslationKey): string {
    return TRANSLATIONS[this.lang()][key];
  }

  category(category: Category): string {
    return this.t(`category.${category}` as TranslationKey);
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }
}
