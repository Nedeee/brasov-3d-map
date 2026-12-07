import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { X } from 'lucide';
import { I18nService } from '../core/i18n.service';
import { IconComponent } from '../core/icon.component';
import type { Place } from '../models/place';

@Component({
  selector: 'app-place-popup',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './place-popup.component.html',
  styleUrl: './place-popup.component.scss',
})
export class PlacePopupComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly closeIcon = X;

  readonly place = input.required<Place>();
  readonly closed = output<void>();

  protected readonly name = computed(() => this.place().name[this.i18n.lang()]);
  protected readonly description = computed(() => this.place().description[this.i18n.lang()]);
  protected readonly hours = computed(() => this.place().openingHours[this.i18n.lang()].trim());
}
