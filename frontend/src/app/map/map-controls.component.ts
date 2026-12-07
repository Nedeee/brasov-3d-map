import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { Home, Minus, Navigation, Plus, RotateCcw, RotateCw } from 'lucide';
import { I18nService } from '../core/i18n.service';
import { IconComponent } from '../core/icon.component';

@Component({
  selector: 'app-map-controls',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map-controls.component.html',
  styleUrl: './map-controls.component.scss',
})
export class MapControlsComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly icons = { Plus, Minus, RotateCcw, RotateCw, Navigation, Home };

  readonly tilted = input(false);
  readonly bearing = input(0);

  readonly zoomIn = output<void>();
  readonly zoomOut = output<void>();
  readonly toggleTilt = output<void>();
  readonly rotateLeft = output<void>();
  readonly rotateRight = output<void>();
  readonly resetNorth = output<void>();
  readonly resetView = output<void>();

  protected readonly needleTurn = computed(() => `rotate(${-this.bearing()}deg)`);
}
