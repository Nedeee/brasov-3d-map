import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { X } from 'lucide';
import { I18nService } from '../core/i18n.service';
import { IconComponent } from '../core/icon.component';
import { CATEGORY_ICON } from '../map/categories';
import { CATEGORIES, type Category } from '../models/place';
import { FilterService } from './filter.service';
import { PlacesService } from './places.service';
import { SelectionService } from './selection.service';

/** Keyboard and screen-reader way to browse every place: the map canvas itself is not readable. */
@Component({
  selector: 'app-places-list',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'closed.emit()' },
  templateUrl: './places-list.component.html',
  styleUrl: './places-list.component.scss',
})
export class PlacesListComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly filter = inject(FilterService);
  protected readonly selection = inject(SelectionService);
  private readonly placesService = inject(PlacesService);

  protected readonly categories: readonly Category[] = CATEGORIES;
  protected readonly icons = CATEGORY_ICON;
  protected readonly closeIcon = X;

  readonly closed = output<void>();
  readonly picked = output<void>();

  protected readonly items = computed(() => {
    const lang = this.i18n.lang();
    return this.placesService
      .places()
      .filter((place) => this.filter.matches(place))
      .map((place) => ({ place, name: place.name[lang] }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  });

  protected pick(slug: string, event: Event): void {
    this.selection.select(slug, event.currentTarget as HTMLElement);
    this.picked.emit();
  }
}
