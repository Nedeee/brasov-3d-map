/** Colours the map style needs. Read from the CSS tokens at runtime so the map always matches the theme. */
export interface MapPalette {
  land: string;
  park: string;
  water: string;
  bldgLow: string;
  bldgHigh: string;
  road: string;
  roadMinor: string;
  rail: string;
  labelPlace: string;
  labelRoad: string;
  labelWater: string;
  labelPark: string;
  labelPeak: string;
  halo: string;
  hillShadow: string;
  hillHighlight: string;
  sky: string;
  horizon: string;
  highlight: string;
}

const TOKENS: Record<keyof MapPalette, string> = {
  land: '--map-land',
  park: '--map-park',
  water: '--map-water',
  bldgLow: '--map-bldg-low',
  bldgHigh: '--map-bldg-high',
  road: '--map-road',
  roadMinor: '--map-road-minor',
  rail: '--map-rail',
  labelPlace: '--map-label-place',
  labelRoad: '--map-label-road',
  labelWater: '--map-label-water',
  labelPark: '--map-label-park',
  labelPeak: '--map-label-peak',
  halo: '--map-halo',
  hillShadow: '--map-hill-shadow',
  hillHighlight: '--map-hill-highlight',
  sky: '--map-sky',
  horizon: '--map-horizon',
  highlight: '--highlight',
};

export function readMapPalette(element: Element = document.documentElement): MapPalette {
  const style = getComputedStyle(element);
  const palette = {} as MapPalette;
  for (const key of Object.keys(TOKENS) as (keyof MapPalette)[]) {
    palette[key] = style.getPropertyValue(TOKENS[key]).trim();
  }
  return palette;
}
