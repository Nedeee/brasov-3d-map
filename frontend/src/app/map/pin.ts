import { createElement } from 'lucide';
import type { Place } from '../models/place';
import { CATEGORY_ICON } from './categories';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface Pin {
  /** The element handed to the map marker. */
  element: HTMLElement;
  button: HTMLButtonElement;
  setLabel(text: string): void;
  setActive(active: boolean): void;
}

/**
 * A pin is a real <button> (keyboard and screen reader operable): teardrop + pictogram + ring.
 * The marker element is a plain wrapper because MapLibre owns its `transform`; all of our scaling lives on the button.
 */
export function createPin(place: Place, spreadPx: number): Pin {
  const element = document.createElement('div');
  element.className = 'pin-wrap';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = `pin pin--${place.category}`;
  button.style.setProperty('--spread-x', `${spreadPx}px`);

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 40');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('pin-shape');
  const ring = document.createElementNS(SVG_NS, 'circle');
  ring.setAttribute('cx', '16');
  ring.setAttribute('cy', '15');
  ring.setAttribute('r', '13');
  ring.classList.add('pin-pulse');
  const shape = document.createElementNS(SVG_NS, 'path');
  shape.setAttribute(
    'd',
    'M16 38.5C16 38.5 3.5 25 3.5 15a12.5 12.5 0 1 1 25 0C28.5 25 16 38.5 16 38.5Z',
  );
  shape.classList.add('pin-body');
  svg.append(ring, shape);

  const icon = createElement(CATEGORY_ICON[place.category]);
  icon.setAttribute('width', '14');
  icon.setAttribute('height', '14');
  icon.setAttribute('stroke-width', '2.4');
  icon.setAttribute('aria-hidden', 'true');
  icon.classList.add('pin-icon');

  const tip = document.createElement('span');
  tip.className = 'pin-tip';
  tip.setAttribute('aria-hidden', 'true');

  button.append(svg, icon, tip);
  element.append(button);

  return {
    element,
    button,
    setLabel(text: string) {
      button.setAttribute('aria-label', text);
      tip.textContent = text;
    },
    setActive(active: boolean) {
      button.classList.toggle('active', active);
    },
  };
}
