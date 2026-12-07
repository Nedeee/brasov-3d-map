import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** The category colours in the SCSS tokens must match the ones validated by tools/palette_check.py. */
describe('design tokens', () => {
  const scss = readFileSync(resolve(process.cwd(), 'src/styles/_tokens.scss'), 'utf-8');
  const python = readFileSync(resolve(process.cwd(), '../tools/palette_check.py'), 'utf-8');
  const categories = [
    'history',
    'religion',
    'museum',
    'nature',
    'education',
    'transport',
    'culture',
  ];

  function pythonCategories(theme: 'day' | 'night'): Record<string, string> {
    const start = python.indexOf(`'${theme}': {`);
    const block = python.slice(start, python.indexOf("'cats':", start) + 400);
    const out: Record<string, string> = {};
    for (const name of categories) {
      const match = new RegExp(`'${name}': '(#[0-9a-f]{6})'`).exec(
        block.slice(block.indexOf("'cats'")),
      );
      if (match) out[name] = match[1];
    }
    return out;
  }

  function scssCategories(mixin: string): Record<string, string> {
    const start = scss.indexOf(`@mixin ${mixin}`);
    const block = scss.slice(start, scss.indexOf('\n}', start));
    const out: Record<string, string> = {};
    for (const name of categories) {
      const match = new RegExp(`--cat-${name}: (#[0-9a-f]{6});`).exec(block);
      if (match) out[name] = match[1];
    }
    return out;
  }

  it('keeps day category colours identical to the validated palette', () => {
    expect(scssCategories('tokens-day')).toEqual(pythonCategories('day'));
  });

  it('keeps night category colours identical to the validated palette', () => {
    expect(scssCategories('tokens-night')).toEqual(pythonCategories('night'));
  });

  it('defines every category in both themes', () => {
    expect(Object.keys(scssCategories('tokens-day'))).toHaveLength(7);
    expect(Object.keys(scssCategories('tokens-night'))).toHaveLength(7);
  });
});
