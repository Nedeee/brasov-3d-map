import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';
import { TERRAIN_EXAGGERATION } from '../config';
import type { Lang } from '../models/place';
import type { MapPalette } from './palette';

export const VECTOR_SOURCE = 'openmaptiles';
export const DEM_SOURCE = 'dem';
export const HILLSHADE_SOURCE = 'dem-hillshade';
export const HIGHLIGHT_SOURCE = 'highlight';
export const BUILDINGS_LAYER = 'buildings-3d';
export const HIGHLIGHT_LAYER = 'building-highlight-3d';
export const BUILDING_MIN_ZOOM = 13;

/** Layers whose `text-field` follows the UI language. */
export const LABEL_LAYERS = [
  'label-city',
  'label-village',
  'label-suburb',
  'label-road',
  'label-water',
  'label-peak',
] as const;

export function nameExpression(lang: Lang): unknown[] {
  return ['coalesce', ['get', `name:${lang}`], ['get', 'name']];
}

export function labelTextField(layerId: string, lang: Lang): unknown[] {
  return layerId === 'label-peak' ? peakExpression(lang) : nameExpression(lang);
}

function peakExpression(lang: Lang): unknown[] {
  const name = nameExpression(lang);
  return ['case', ['has', 'ele'], ['concat', name, '\n', ['get', 'ele'], ' m'], name];
}

const widths = (a: number, b: number, c: number): unknown[] => [
  'interpolate',
  ['exponential', 1.4],
  ['zoom'],
  10,
  a,
  14,
  b,
  18,
  c,
];

function road(
  id: string,
  classes: string[],
  color: string,
  width: [number, number, number],
  minzoom = 0,
): LayerSpecification {
  return {
    id,
    type: 'line',
    source: VECTOR_SOURCE,
    'source-layer': 'transportation',
    minzoom,
    filter: ['in', ['get', 'class'], ['literal', classes]],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': widths(...width) as never },
  };
}

function label(
  id: string,
  sourceLayer: string,
  color: string,
  halo: string,
  textField: unknown,
  extra: {
    filter?: unknown;
    minzoom?: number;
    maxzoom?: number;
    size: unknown;
    font?: string;
    line?: boolean;
    upper?: boolean;
  },
): LayerSpecification {
  return {
    id,
    type: 'symbol',
    source: VECTOR_SOURCE,
    'source-layer': sourceLayer,
    minzoom: extra.minzoom ?? 0,
    maxzoom: extra.maxzoom ?? 24,
    ...(extra.filter ? { filter: extra.filter as never } : {}),
    layout: {
      'text-field': textField as never,
      'text-font': [extra.font ?? 'Noto Sans Regular'],
      'text-size': extra.size as never,
      'text-max-width': 8,
      'text-letter-spacing': extra.upper ? 0.08 : 0,
      'text-transform': extra.upper ? 'uppercase' : 'none',
      ...(extra.line ? { 'symbol-placement': 'line' as const } : {}),
    },
    paint: { 'text-color': color, 'text-halo-color': halo, 'text-halo-width': 1.6 },
  } as LayerSpecification;
}

const DEM_TILES = {
  type: 'raster-dem' as const,
  tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
  encoding: 'terrarium' as const,
  tileSize: 256,
  maxzoom: 14,
};

/** The complete map style for a palette and a language. Pure: the same input gives the same style. */
export function buildMapStyle(p: MapPalette, lang: Lang): StyleSpecification {
  const height = ['coalesce', ['get', 'render_height'], 5];
  const base = ['coalesce', ['get', 'render_min_height'], 0];
  const layers: LayerSpecification[] = [
    { id: 'background', type: 'background', paint: { 'background-color': p.land } },
    {
      id: 'landcover',
      type: 'fill',
      source: VECTOR_SOURCE,
      'source-layer': 'landcover',
      filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass', 'farmland']]],
      paint: { 'fill-color': p.park, 'fill-opacity': 0.55 },
    },
    {
      id: 'parks',
      type: 'fill',
      source: VECTOR_SOURCE,
      'source-layer': 'park',
      paint: { 'fill-color': p.park },
    },
    {
      id: 'landuse-green',
      type: 'fill',
      source: VECTOR_SOURCE,
      'source-layer': 'landuse',
      filter: [
        'in',
        ['get', 'class'],
        ['literal', ['cemetery', 'pitch', 'playground', 'garden', 'grass']],
      ],
      paint: { 'fill-color': p.park, 'fill-opacity': 0.8 },
    },
    {
      id: 'hillshade',
      type: 'hillshade',
      source: HILLSHADE_SOURCE,
      paint: {
        'hillshade-shadow-color': p.hillShadow,
        'hillshade-highlight-color': p.hillHighlight,
        'hillshade-accent-color': p.hillShadow,
        'hillshade-exaggeration': 0.35,
      },
    },
    {
      id: 'water',
      type: 'fill',
      source: VECTOR_SOURCE,
      'source-layer': 'water',
      paint: { 'fill-color': p.water },
    },
    {
      id: 'waterway',
      type: 'line',
      source: VECTOR_SOURCE,
      'source-layer': 'waterway',
      paint: { 'line-color': p.water, 'line-width': widths(0.6, 1.8, 3) as never },
    },
    {
      id: 'rail',
      type: 'line',
      source: VECTOR_SOURCE,
      'source-layer': 'transportation',
      minzoom: 11,
      filter: ['==', ['get', 'class'], 'rail'],
      paint: { 'line-color': p.rail, 'line-width': 1, 'line-dasharray': [3, 3] },
    },
    road('road-path', ['path', 'pedestrian'], p.roadMinor, [0.5, 0.9, 2], 14),
    road('road-minor', ['minor', 'service', 'track'], p.roadMinor, [0.6, 1.4, 4], 12),
    road('road-tertiary', ['tertiary'], p.road, [1, 2.4, 7], 11),
    road('road-secondary', ['secondary'], p.road, [1.3, 3, 9], 10),
    road('road-primary', ['primary', 'trunk', 'motorway'], p.road, [1.6, 3.6, 11]),
    {
      id: BUILDINGS_LAYER,
      type: 'fill-extrusion',
      source: VECTOR_SOURCE,
      'source-layer': 'building',
      minzoom: BUILDING_MIN_ZOOM,
      filter: ['!', ['to-boolean', ['get', 'hide_3d']]] as never,
      paint: {
        'fill-extrusion-height': height as never,
        'fill-extrusion-base': base as never,
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          height,
          0,
          p.bldgLow,
          60,
          p.bldgHigh,
        ] as never,
        'fill-extrusion-opacity': 0.96,
      },
    },
    {
      id: HIGHLIGHT_LAYER,
      type: 'fill-extrusion',
      source: HIGHLIGHT_SOURCE,
      minzoom: BUILDING_MIN_ZOOM,
      paint: {
        'fill-extrusion-height': ['+', height, 1.2] as never,
        'fill-extrusion-base': base as never,
        'fill-extrusion-color': p.highlight,
        'fill-extrusion-opacity': 1,
      },
    },
    label('label-city', 'place', p.labelPlace, p.halo, nameExpression(lang), {
      filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]],
      size: ['interpolate', ['linear'], ['zoom'], 8, 13, 14, 20],
      font: 'Noto Sans Bold',
    }),
    label('label-village', 'place', p.labelPlace, p.halo, nameExpression(lang), {
      filter: ['in', ['get', 'class'], ['literal', ['village', 'hamlet']]],
      minzoom: 10.5,
      size: ['interpolate', ['linear'], ['zoom'], 10, 11, 15, 14],
    }),
    label('label-suburb', 'place', p.labelRoad, p.halo, nameExpression(lang), {
      filter: ['in', ['get', 'class'], ['literal', ['suburb', 'neighbourhood', 'quarter']]],
      minzoom: 11.5,
      maxzoom: 16.5,
      size: ['interpolate', ['linear'], ['zoom'], 11, 10, 16, 13],
      upper: true,
    }),
    label('label-road', 'transportation_name', p.labelRoad, p.halo, nameExpression(lang), {
      minzoom: 14.5,
      size: 11,
      line: true,
    }),
    label('label-water', 'water_name', p.labelWater, p.halo, nameExpression(lang), {
      minzoom: 12,
      size: 12,
      font: 'Noto Sans Italic',
    }),
    label('label-peak', 'mountain_peak', p.labelPeak, p.halo, peakExpression(lang), {
      minzoom: 11.5,
      size: 12,
    }),
  ];

  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      [VECTOR_SOURCE]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      // Two sources over the same tiles: MapLibre renders 3D terrain better when the hillshade has its own source.
      [DEM_SOURCE]: { ...DEM_TILES, attribution: 'Terrain: Mapzen / AWS Terrain Tiles' },
      [HILLSHADE_SOURCE]: DEM_TILES,
      [HIGHLIGHT_SOURCE]: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    },
    layers,
    terrain: { source: DEM_SOURCE, exaggeration: TERRAIN_EXAGGERATION },
    sky: {
      'sky-color': p.sky,
      'horizon-color': p.horizon,
      'fog-color': p.horizon,
      'sky-horizon-blend': 0.5,
      'horizon-fog-blend': 0.5,
      'fog-ground-blend': 0.4,
    },
  };
}
