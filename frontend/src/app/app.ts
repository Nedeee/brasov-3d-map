import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { List, Moon, Sun, SunMoon, type IconNode } from 'lucide';
import { I18nService } from './core/i18n.service';
import { IconComponent } from './core/icon.component';
import { ThemeService, type ThemePreference } from './core/theme.service';
import type { TranslationKey } from './core/translations';
import { MapComponent } from './map/map.component';
import type { Lang } from './models/place';
import { PlacesListComponent } from './places/places-list.component';
import { PlacesService } from './places/places.service';

@Component({
  selector: 'app-root',
  imports: [MapComponent, IconComponent, PlacesListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly themeService = inject(ThemeService);
  protected readonly places = inject(PlacesService);

  protected readonly listIcon = List;
  protected readonly listOpen = signal(false);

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

  private readonly toggle = viewChild<ElementRef<HTMLButtonElement>>('listToggle');

  protected toggleList(): void {
    this.listOpen.update((open) => !open);
  }

  protected closeList(restoreFocus = true): void {
    this.listOpen.set(false);
    if (restoreFocus) this.toggle()?.nativeElement.focus();
  }

  /** On a phone the list covers the map, so choosing a place closes it and shows the popup. */
  protected onPicked(): void {
    if (typeof matchMedia === 'function' && matchMedia('(max-width: 640px)').matches)
      this.closeList(false);
  }
}
