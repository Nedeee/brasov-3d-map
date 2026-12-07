import { TRANSLATIONS } from './translations';

describe('translations', () => {
  const en = Object.keys(TRANSLATIONS.en).sort();
  const ro = Object.keys(TRANSLATIONS.ro).sort();

  it('has identical keys in English and Romanian', () => {
    expect(ro).toEqual(en);
  });

  it('has no empty strings', () => {
    for (const lang of ['en', 'ro'] as const) {
      for (const [key, value] of Object.entries(TRANSLATIONS[lang])) {
        expect(value.trim(), `${lang}:${key}`).not.toBe('');
      }
    }
  });

  it('uses comma-below diacritics, never cedilla forms', () => {
    const cedilla = /[\u015e\u015f\u0162\u0163]/;
    for (const lang of ['en', 'ro'] as const) {
      for (const [key, value] of Object.entries(TRANSLATIONS[lang])) {
        expect(cedilla.test(value), `${lang}:${key}`).toBe(false);
      }
    }
  });
});
