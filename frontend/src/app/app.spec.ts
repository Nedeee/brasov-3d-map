import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { I18nService } from './core/i18n.service';

describe('App shell', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('renders the title in the current language', async () => {
    const fixture = TestBed.createComponent(App);
    const i18n = TestBed.inject(I18nService);
    i18n.setLang('en');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Brașov 3D Map');

    i18n.setLang('ro');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Harta 3D Brașov');
  });

  it('marks the active language and theme with aria-pressed', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(I18nService).setLang('ro');
    await fixture.whenStable();
    const pressed = fixture.nativeElement.querySelectorAll('button[aria-pressed="true"]');
    expect(pressed.length).toBe(2);
  });
});
