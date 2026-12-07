import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from './core/i18n.service';
import { ThemeService, type ThemePreference } from './core/theme.service';
import type { Lang } from './models/place';
import type { TranslationKey } from './core/translations';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly themeService = inject(ThemeService);

  protected readonly languages: readonly Lang[] = ['en', 'ro'];
  protected readonly themes: readonly { value: ThemePreference; key: TranslationKey }[] = [
    { value: 'auto', key: 'theme.auto' },
    { value: 'day', key: 'theme.day' },
    { value: 'night', key: 'theme.night' },
  ];
}
