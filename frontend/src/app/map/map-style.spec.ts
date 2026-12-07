import {
  BUILDINGS_LAYER,
  DEM_SOURCE,
  HIGHLIGHT_LAYER,
  HILLSHADE_SOURCE,
  LABEL_LAYERS,
  buildMapStyle,
  labelTextField,
} from './map-style';
import type { MapPalette } from './palette';

const palette: MapPalette = {
  land: '#111111',
  park: '#222222',
  water: '#333333',
  bldgLow: '#444444',
  bldgHigh: '#555555',
  road: '#666666',
  roadMinor: '#777777',
  rail: '#888888',
  labelPlace: '#999999',
  labelRoad: '#aaaaaa',
  labelWater: '#bbbbbb',
  labelPark: '#cccccc',
  labelPeak: '#dddddd',
  halo: '#000000',
  hillShadow: '#010101',
  hillHighlight: '#fefefe',
  sky: '#123456',
  horizon: '#654321',
  highlight: '#00ff00',
};

describe('buildMapStyle', () => {
  const style = buildMapStyle(palette, 'en');
  const ids = style.layers.map((l) => l.id);

  it('has unique layer ids', () => {
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uses Terrarium elevation with the configured exaggeration, and a separate source for the hillshade', () => {
    const dem = style.sources[DEM_SOURCE] as { type: string; encoding: string };
    expect(dem.type).toBe('raster-dem');
    expect(dem.encoding).toBe('terrarium');
    expect(style.terrain).toEqual({ source: DEM_SOURCE, exaggeration: 1.3 });
    expect(style.sources[HILLSHADE_SOURCE]).toBeDefined();
  });

  it('draws the highlight above the buildings, from the same zoom', () => {
    const buildings = style.layers.findIndex((l) => l.id === BUILDINGS_LAYER);
    const highlight = style.layers.findIndex((l) => l.id === HIGHLIGHT_LAYER);
    expect(highlight).toBeGreaterThan(buildings);
    expect(style.layers[highlight].minzoom).toBe(style.layers[buildings].minzoom);
  });

  it('contains every label layer', () => {
    for (const id of LABEL_LAYERS) expect(ids).toContain(id);
  });

  it('takes its colours from the palette', () => {
    const background = style.layers.find((l) => l.id === 'background');
    expect(background && 'paint' in background && background.paint).toEqual({
      'background-color': '#111111',
    });
    expect(JSON.stringify(style.layers.find((l) => l.id === 'water'))).toContain('#333333');
    expect(style.sky?.['sky-color']).toBe('#123456');
  });

  it('is pure: the same input gives the same style', () => {
    expect(JSON.stringify(buildMapStyle(palette, 'ro'))).toBe(
      JSON.stringify(buildMapStyle(palette, 'ro')),
    );
  });
});

describe('labelTextField', () => {
  it('prefers the language name and falls back to the local name', () => {
    expect(labelTextField('label-city', 'ro')).toEqual([
      'coalesce',
      ['get', 'name:ro'],
      ['get', 'name'],
    ]);
    expect(labelTextField('label-city', 'en')).toEqual([
      'coalesce',
      ['get', 'name:en'],
      ['get', 'name'],
    ]);
  });

  it('adds the elevation to peaks only when the data has it', () => {
    expect(JSON.stringify(labelTextField('label-peak', 'en'))).toContain('"has","ele"');
  });
});
