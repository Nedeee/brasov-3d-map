import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

type Listener = (event: { matches: boolean }) => void;

function stubSystem(dark: boolean) {
  const listeners: Listener[] = [];
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: dark,
      addEventListener: (_: string, fn: Listener) => listeners.push(fn),
    })),
  );
  return (matches: boolean) => listeners.forEach((fn) => fn({ matches }));
}

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });
  afterEach(() => vi.unstubAllGlobals());

  it('follows the system in auto mode, live', () => {
    const change = stubSystem(false);
    const theme = TestBed.inject(ThemeService);
    expect(theme.theme()).toBe('day');
    change(true);
    expect(theme.theme()).toBe('night');
    expect(document.documentElement.dataset['theme']).toBeUndefined();
  });

  it('applies an explicit choice to the document at once and remembers it', () => {
    stubSystem(false);
    const theme = TestBed.inject(ThemeService);
    theme.set('night');
    expect(theme.theme()).toBe('night');
    expect(document.documentElement.dataset['theme']).toBe('night');
    expect(localStorage.getItem('brasov-map-theme')).toBe('night');
  });

  it('returns to the system theme when set back to auto', () => {
    stubSystem(true);
    const theme = TestBed.inject(ThemeService);
    theme.set('day');
    theme.set('auto');
    expect(theme.theme()).toBe('night');
    expect(document.documentElement.dataset['theme']).toBeUndefined();
  });
});
