import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EnvironmentInjector,
  afterNextRender,
  computed,
  createComponent,
  effect,
  inject,
  isDevMode,
  signal,
  untracked,
  viewChild,
  type ComponentRef,
  type OnDestroy,
} from '@angular/core';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type {
  GeoJSONSource,
  LngLatLike,
  Map as MapLibreMap,
  MapGeoJSONFeature,
  Marker,
  Popup,
} from 'maplibre-gl';
import { CAMERA_LIMITS, INITIAL_VIEW, INTRO_VIEW, SELECT_ZOOM, TILT_PITCH } from '../config';
import { I18nService } from '../core/i18n.service';
import { DURATION, POPUP_START_SHARE, cameraTravelMs } from '../core/motion';
import { MotionService } from '../core/motion.service';
import { ThemeService } from '../core/theme.service';
import type { Place } from '../models/place';
import { FilterService } from '../places/filter.service';
import { PlacesService } from '../places/places.service';
import { SelectionService } from '../places/selection.service';
import { computeSpread, pointInGeometry, polygonContaining } from './geo';
import {
  BUILDINGS_LAYER,
  BUILDING_MIN_ZOOM,
  HIGHLIGHT_SOURCE,
  LABEL_LAYERS,
  VECTOR_SOURCE,
  buildMapStyle,
  labelTextField,
} from './map-style';
import { MapControlsComponent } from './map-controls.component';
import { readMapPalette } from './palette';
import { PlacePopupComponent } from './place-popup.component';
import { createPin, type Pin } from './pin';

type Maplibre = typeof import('maplibre-gl');
type Status = 'loading' | 'ready' | 'error';

const READY_TIMEOUT_MS = 20_000;
const HINT_KEY = 'brasov-map-hint-dismissed';
const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] };

interface Shown {
  slug: string;
  popup: Popup;
  ref: ComponentRef<PlacePopupComponent>;
}

@Component({
  selector: 'app-map',
  imports: [MapControlsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss',
})
export class MapComponent implements OnDestroy {
  protected readonly i18n = inject(I18nService);
  private readonly theme = inject(ThemeService);
  private readonly motion = inject(MotionService);
  private readonly placesService = inject(PlacesService);
  private readonly selection = inject(SelectionService);
  private readonly filter = inject(FilterService);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');

  protected readonly status = signal<Status>('loading');
  protected readonly camera = signal({
    lat: INITIAL_VIEW.center[1],
    lng: INITIAL_VIEW.center[0],
    zoom: INITIAL_VIEW.zoom,
    pitch: 0,
    bearing: 0,
  });
  protected readonly tilted = computed(() => this.camera().pitch > 5);
  protected readonly hintVisible = signal(!this.readHintDismissed());

  private lib?: Maplibre;
  private map?: MapLibreMap;
  private readonly pins = new Map<string, { marker: Marker; pin: Pin }>();
  private shown?: Shown;
  private popupTimer?: ReturnType<typeof setTimeout>;
  private readyTimer?: ReturnType<typeof setTimeout>;
  private hovered: Place | null = null;
  private destroyed = false;
  /** The opening glide plays once per page load, and never for visitors who asked for reduced motion. */
  private intro = !this.motion.reduced();

  constructor() {
    afterNextRender(() => void this.init());

    effect(() => {
      this.theme.theme();
      untracked(() => this.applyTheme());
    });
    effect(() => {
      const lang = this.i18n.lang();
      untracked(() => this.applyLanguage(lang));
    });
    effect(() => {
      const places = this.placesService.places();
      untracked(() => this.syncPins(places));
    });
    effect(() => {
      this.filter.category();
      untracked(() => this.applyFilter());
    });
    effect(() => {
      const slug = this.selection.selected();
      untracked(() => (slug ? this.open(slug) : this.closePopup(false)));
    });
    document.addEventListener('keydown', this.onKeydown);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    document.removeEventListener('keydown', this.onKeydown);
    this.disposeMap();
  }

  // ---------------------------------------------------------------- start-up

  private async init(): Promise<void> {
    this.status.set('loading');
    this.readyTimer = setTimeout(() => this.fail(), READY_TIMEOUT_MS);
    try {
      const lib = await import('maplibre-gl');
      if (this.destroyed) return;
      lib.setWorkerUrl('/maplibre-gl-worker.mjs');
      this.lib = lib;
      const map = new lib.Map({
        container: this.container().nativeElement,
        style: buildMapStyle(readMapPalette(), this.i18n.lang()),
        center: INITIAL_VIEW.center,
        zoom: this.intro ? INTRO_VIEW.zoom : INITIAL_VIEW.zoom,
        pitch: this.intro ? INTRO_VIEW.pitch : INITIAL_VIEW.pitch,
        bearing: this.intro ? INTRO_VIEW.bearing : INITIAL_VIEW.bearing,
        minZoom: CAMERA_LIMITS.minZoom,
        maxZoom: CAMERA_LIMITS.maxZoom,
        maxPitch: CAMERA_LIMITS.maxPitch,
        maxBounds: CAMERA_LIMITS.maxBounds,
        attributionControl: false,
      });
      this.map = map;
      if (isDevMode()) Object.assign(window, { __map: map });
      map.addControl(new lib.AttributionControl({ compact: true }), 'bottom-left');

      map.on('move', () => this.onMove());
      map.on('moveend', () => this.refreshHighlight());
      map.on('click', () => this.selection.clear());
      map.on('error', () => undefined); // a failed tile must not break the rest of the map
      map.once('load', () => {
        this.syncPins(this.placesService.places());
        this.onMove();
        setTimeout(() => this.ready(), 2500);
      });
      map.once('idle', () => this.ready());
    } catch {
      this.fail();
    }
  }

  private ready(): void {
    if (this.status() !== 'loading' || this.destroyed) return;
    clearTimeout(this.readyTimer);
    performance.mark('map-ready');
    this.status.set('ready');
    this.playIntro();
    this.refreshHighlight();
  }

  private playIntro(): void {
    const map = this.map;
    if (!map || !this.intro) return;
    this.intro = false;
    map.easeTo({
      ...INITIAL_VIEW,
      duration: this.ms(DURATION.cameraIntro),
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  }

  private fail(): void {
    if (this.status() === 'ready' || this.destroyed) return;
    clearTimeout(this.readyTimer);
    this.disposeMap();
    this.status.set('error');
  }

  protected retry(): void {
    this.disposeMap();
    void this.init();
  }

  private disposeMap(): void {
    clearTimeout(this.readyTimer);
    clearTimeout(this.popupTimer);
    this.removePopupNow();
    this.pins.forEach(({ marker }) => marker.remove());
    this.pins.clear();
    this.map?.remove();
    this.map = undefined;
  }

  // ---------------------------------------------------------------- theme and language

  private applyTheme(): void {
    const map = this.map;
    if (!map) return;
    map.setStyle(buildMapStyle(readMapPalette(), this.i18n.lang()), { diff: true });
    map.once('idle', () => this.refreshHighlight());
  }

  private applyLanguage(lang: 'en' | 'ro'): void {
    const map = this.map;
    if (map?.isStyleLoaded()) {
      for (const id of LABEL_LAYERS) {
        if (map.getLayer(id))
          map.setLayoutProperty(id, 'text-field', labelTextField(id, lang) as never);
      }
    }
    for (const place of this.placesService.places())
      this.pins.get(place.slug)?.pin.setLabel(place.name[lang]);
  }

  // ---------------------------------------------------------------- camera

  private onMove(): void {
    const map = this.map;
    if (!map) return;
    const c = map.getCenter();
    const zoom = map.getZoom();
    this.camera.set({
      lat: Math.round(c.lat * 1e4) / 1e4,
      lng: Math.round(c.lng * 1e4) / 1e4,
      zoom: Math.round(zoom * 10) / 10,
      pitch: Math.round(map.getPitch()),
      bearing: Math.round(((map.getBearing() % 360) + 360) % 360),
    });
    const el = this.container().nativeElement;
    el.style.setProperty('--pin-scale', String(Math.min(1, Math.max(0.6, (zoom - 11) / 4))));
    el.style.setProperty('--spread', String(Math.min(1, Math.max(0, (zoom - 14.5) / 1.5))));
    this.fitPopup();
  }

  /** Keeps a tall popup below the top bar: its height is limited to the room above the pin. */
  private fitPopup(): void {
    const map = this.map;
    const shown = this.shown;
    if (!map || !shown) return;
    const offset = this.popupOffset();
    shown.popup.setOffset(offset);
    const pin = map.project(shown.popup.getLngLat());
    const room = pin.y + offset[1] - 80;
    this.container().nativeElement.style.setProperty(
      '--popup-max-h',
      `${Math.max(160, Math.floor(room))}px`,
    );
  }

  private popupOffset(): [number, number] {
    const pitch = this.map?.getPitch() ?? 0;
    return [0, -(56 + pitch * 1.1)];
  }

  private ms(value: number): number {
    return this.motion.ms(value);
  }

  protected zoomIn(): void {
    this.map?.zoomIn({ duration: this.ms(DURATION.cameraStep) });
  }

  protected zoomOut(): void {
    this.map?.zoomOut({ duration: this.ms(DURATION.cameraStep) });
  }

  protected toggleTilt(): void {
    const map = this.map;
    if (map)
      map.easeTo({
        pitch: map.getPitch() > 5 ? 0 : TILT_PITCH,
        duration: this.ms(DURATION.cameraTilt),
      });
  }

  protected rotate(delta: number): void {
    const map = this.map;
    if (map)
      map.easeTo({ bearing: map.getBearing() + delta, duration: this.ms(DURATION.cameraStep) });
  }

  protected resetNorth(): void {
    this.map?.easeTo({ bearing: 0, duration: this.ms(DURATION.cameraStep) });
  }

  protected resetView(): void {
    this.selection.clear();
    const map = this.map;
    if (!map) return;
    const here = map.project(map.getCenter());
    const home = map.project(INITIAL_VIEW.center);
    map.flyTo({
      ...INITIAL_VIEW,
      duration: this.ms(cameraTravelMs(Math.hypot(here.x - home.x, here.y - home.y))),
      essential: true,
    });
  }

  // ---------------------------------------------------------------- pins

  private syncPins(places: readonly Place[]): void {
    const map = this.map;
    const lib = this.lib;
    if (!map || !lib) return;
    const spread = computeSpread(places);
    const lang = this.i18n.lang();
    let arrival = 0;
    for (const place of places) {
      if (this.pins.has(place.slug)) continue;
      const pin = createPin(place, spread.get(place.slug) ?? 0);
      pin.button.style.setProperty(
        '--enter-delay',
        `${this.ms(arrival++ * DURATION.pinStagger)}ms`,
      );
      pin.setLabel(place.name[lang]);
      pin.button.addEventListener('click', (event) => {
        event.stopPropagation();
        this.selection.select(place.slug, pin.button);
      });
      pin.button.addEventListener('mouseenter', () => this.hover(place));
      pin.button.addEventListener('mouseleave', () => this.hover(null));
      pin.button.addEventListener('focus', () => {
        this.hover(place);
        this.keepInView(place);
      });
      pin.button.addEventListener('blur', () => this.hover(null));
      const marker = new lib.Marker({ element: pin.element, anchor: 'bottom' })
        .setLngLat([place.lng, place.lat])
        .addTo(map);
      this.pins.set(place.slug, { marker, pin });
    }
    this.applyFilter();
    this.onMove();
  }

  /** Hides the pins of places that the category filter excludes. */
  private applyFilter(): void {
    for (const place of this.placesService.places()) {
      const pin = this.pins.get(place.slug);
      if (pin) pin.pin.element.style.display = this.filter.matches(place) ? '' : 'none';
    }
  }

  /** Tabbing to a pin outside the view pans the map to it, so keyboard users never lose their place. */
  private keepInView(place: Place): void {
    const map = this.map;
    if (!map) return;
    const p = map.project([place.lng, place.lat]);
    const { width, height } = this.container().nativeElement.getBoundingClientRect();
    const margin = 72;
    if (p.x < margin || p.y < margin + 40 || p.x > width - margin || p.y > height - margin) {
      map.easeTo({ center: [place.lng, place.lat], duration: this.ms(500) });
    }
  }

  private hover(place: Place | null): void {
    this.hovered = place;
    this.refreshHighlight();
  }

  // ---------------------------------------------------------------- selection

  private open(slug: string): void {
    const map = this.map;
    const place = this.placesService.places().find((p) => p.slug === slug);
    if (!map || !place) return;

    this.hintVisible.set(false);
    this.rememberHint();
    clearTimeout(this.popupTimer);
    this.closePopup(true);
    this.pins.forEach(({ pin }, key) => pin.setActive(key === slug));

    const target = { center: [place.lng, place.lat] as LngLatLike };
    const size = this.container().nativeElement.getBoundingClientRect();
    const offsetY = Math.min(170, size.height * 0.22);
    const from = map.project(map.getCenter());
    const to = map.project(target.center);
    const distance = Math.hypot(to.x - from.x, to.y - (from.y + offsetY));
    const duration = this.ms(cameraTravelMs(distance));

    map.flyTo({
      center: target.center,
      zoom: Math.max(map.getZoom(), SELECT_ZOOM),
      offset: [0, offsetY],
      duration,
      essential: true,
    });
    this.popupTimer = setTimeout(() => this.showPopup(place), duration * POPUP_START_SHARE);
  }

  private showPopup(place: Place): void {
    const map = this.map;
    const lib = this.lib;
    if (!map || !lib || this.selection.selected() !== place.slug) return;
    const ref = createComponent(PlacePopupComponent, { environmentInjector: this.injector });
    ref.setInput('place', place);
    ref.instance.closed.subscribe(() => this.selection.clear());
    this.appRef.attachView(ref.hostView);
    const popup = new lib.Popup({
      closeButton: false,
      closeOnClick: false,
      closeOnMove: false,
      focusAfterOpen: false,
      maxWidth: 'none',
      className: 'place-popup',
      offset: this.popupOffset(),
    })
      .setLngLat([place.lng, place.lat])
      .setDOMContent(ref.location.nativeElement)
      .addTo(map);
    this.shown = { slug: place.slug, popup, ref };
    // Focus the dialog itself (not its first button) so a screen reader announces the place before the controls.
    const content = ref.location.nativeElement as HTMLElement;
    queueMicrotask(() =>
      content.querySelector<HTMLElement>('.card')?.focus({ preventScroll: true }),
    );
    this.fitPopup();
    this.refreshHighlight();
  }

  /** `replacing`: another place is about to open, so keep the selection state alone. */
  private closePopup(replacing: boolean): void {
    clearTimeout(this.popupTimer);
    const shown = this.shown;
    this.shown = undefined;
    if (!replacing) {
      this.pins.forEach(({ pin }) => pin.setActive(false));
      this.refreshHighlight();
    }
    if (!shown) return;

    const keepFocus = !replacing && shown.popup.getElement()?.contains(document.activeElement);
    shown.popup.getElement()?.classList.add('closing');
    const fade = this.motion.reduced() ? 80 : DURATION.fast;
    setTimeout(() => {
      shown.popup.remove();
      shown.ref.destroy();
    }, fade);
    if (!replacing && (keepFocus || document.activeElement === document.body)) {
      const origin = this.selection.origin;
      const target =
        origin?.isConnected && origin.offsetParent !== null
          ? origin
          : this.pins.get(shown.slug)?.pin.button;
      target?.focus({ preventScroll: true });
    }
  }

  private removePopupNow(): void {
    this.shown?.popup.remove();
    this.shown?.ref.destroy();
    this.shown = undefined;
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.selection.selected()) this.selection.clear();
  };

  // ---------------------------------------------------------------- building highlight

  /** Highlights the building under the hovered pin, falling back to the selected place. */
  private refreshHighlight(): void {
    const map = this.map;
    if (!map || !map.isStyleLoaded()) return;
    const source = map.getSource(HIGHLIGHT_SOURCE) as GeoJSONSource | undefined;
    if (!source) return;
    const slug = this.selection.selected();
    const place = this.hovered ?? this.placesService.places().find((p) => p.slug === slug) ?? null;
    if (!place || map.getZoom() < BUILDING_MIN_ZOOM) {
      source.setData(EMPTY);
      return;
    }
    const p = map.project([place.lng, place.lat]);
    const features = map.queryRenderedFeatures(
      [
        [p.x - 12, p.y - 12],
        [p.x + 12, p.y + 12],
      ],
      { layers: [BUILDINGS_LAYER] },
    );
    const hit = features.find((f) => pointInGeometry(place.lng, place.lat, f.geometry));
    source.setData(
      hit ? { type: 'FeatureCollection', features: this.buildingParts(map, hit, place) } : EMPTY,
    );
  }

  /**
   * The geometry to glow for the building under a place:
   * - a merged block (MultiPolygon) shrinks to the one polygon under the pin;
   * - a real building split by tile edges is stitched back together from every loaded tile piece with the same id.
   */
  private buildingParts(map: MapLibreMap, hit: MapGeoJSONFeature, place: Place): Feature[] {
    const properties = {
      render_height: hit.properties?.['render_height'],
      render_min_height: hit.properties?.['render_min_height'],
    };
    const plain = (geometry: Geometry): Feature => ({
      type: 'Feature',
      // Tile features can't be cloned to the worker as they are: copy to plain JSON.
      geometry: JSON.parse(JSON.stringify(geometry)),
      properties,
    });

    if (hit.geometry.type === 'MultiPolygon') {
      const part = polygonContaining(place.lng, place.lat, hit.geometry);
      return part ? [plain(part)] : [];
    }
    const pieces =
      hit.id == null
        ? []
        : map.querySourceFeatures(VECTOR_SOURCE, {
            sourceLayer: 'building',
            filter: ['==', ['id'], hit.id],
          });
    const geometries = pieces.length ? pieces.map((piece) => piece.geometry) : [hit.geometry];
    return geometries.filter((g) => g.type === 'Polygon' || g.type === 'MultiPolygon').map(plain);
  }

  // ---------------------------------------------------------------- hint

  private readHintDismissed(): boolean {
    try {
      return localStorage.getItem(HINT_KEY) === '1';
    } catch {
      return false;
    }
  }

  private rememberHint(): void {
    try {
      localStorage.setItem(HINT_KEY, '1');
    } catch {
      /* storage unavailable */
    }
  }

  protected dismissHint(): void {
    this.hintVisible.set(false);
    this.rememberHint();
  }
}
