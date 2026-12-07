import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Moon, Sun, SunMoon, type IconNode } from 'lucide';
import { I18nService } from './core/i18n.service';
import { IconComponent } from './core/icon.component';
import { ThemeService, type ThemePreference } from './core/theme.service';
import type { TranslationKey } from './core/translations';
import { MapComponent } from './map/map.component';
import type { Lang } from './models/place';
import { PlacesService } from './places/places.service';

@Component({
  selector: 'app-root',
  imports: [MapComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly themeService = inject(ThemeService);
  protected readonly places = inject(PlacesService);

  protected readonly languages: readonly Lang[] = ['en', 'ro'];
  protected readonly themes: readonly {
    value: ThemePreference;
    key: TranslationKey;
    icon: IconNode;
  }[] = [
    { value: 'auto', key: 'theme.auto', icon: SunMoon },
    { value: 'day', key: 'theme.day', icon: Sun },
    { value: 'night', key: 'theme.night', icon: Moon },
  ];
}
