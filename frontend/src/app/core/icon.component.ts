import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { createElement, type IconNode } from 'lucide';

/** Renders a Lucide icon (decorative; the parent control carries the accessible name). */
@Component({
  selector: 'app-icon',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', style: 'display: inline-flex' },
})
export class IconComponent {
  readonly node = input.required<IconNode>();
  readonly size = input(20);
  readonly stroke = input(2);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => {
      const svg = createElement(this.node());
      const size = String(this.size());
      svg.setAttribute('width', size);
      svg.setAttribute('height', size);
      svg.setAttribute('stroke-width', String(this.stroke()));
      this.host.nativeElement.replaceChildren(svg);
    });
  }
}
