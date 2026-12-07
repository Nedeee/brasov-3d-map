import type { Geometry, Polygon, Position } from 'geojson';

type Ring = Position[];

/** Ray casting; `ring` is a closed or open list of [lng, lat]. */
function inRing(x: number, y: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPolygon(x: number, y: number, rings: Ring[]): boolean {
  if (!rings.length || !inRing(x, y, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) if (inRing(x, y, rings[i])) return false;
  return true;
}

/** Whether a point lies inside a Polygon or MultiPolygon (holes respected). Other geometries: false. */
export function pointInGeometry(lng: number, lat: number, geometry: Geometry): boolean {
  if (geometry.type === 'Polygon') return inPolygon(lng, lat, geometry.coordinates);
  if (geometry.type === 'MultiPolygon')
    return geometry.coordinates.some((p) => inPolygon(lng, lat, p));
  return false;
}

/** The single polygon of a (Multi)Polygon that contains the point, so one building can be told from a merged block. */
export function polygonContaining(lng: number, lat: number, geometry: Geometry): Polygon | null {
  if (geometry.type === 'Polygon')
    return inPolygon(lng, lat, geometry.coordinates) ? geometry : null;
  if (geometry.type === 'MultiPolygon') {
    const part = geometry.coordinates.find((rings) => inPolygon(lng, lat, rings));
    return part ? { type: 'Polygon', coordinates: part } : null;
  }
  return null;
}

export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371008.8;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Horizontal pixel offsets that fan out places standing almost on top of each other (closer than `thresholdM`).
 * Deterministic: places are grouped by proximity and spread symmetrically around the group's true position.
 */
export function computeSpread<T extends { slug: string; lat: number; lng: number }>(
  places: readonly T[],
  thresholdM = 45,
  stepPx = 26,
): Map<string, number> {
  const offsets = new Map<string, number>();
  const seen = new Set<string>();
  const sorted = [...places].sort((a, b) => a.slug.localeCompare(b.slug));
  for (const place of sorted) {
    if (seen.has(place.slug)) continue;
    const group = sorted.filter((q) => !seen.has(q.slug) && distanceMeters(place, q) < thresholdM);
    group.forEach((q) => seen.add(q.slug));
    group.forEach((q, i) => offsets.set(q.slug, (i - (group.length - 1) / 2) * stepPx));
  }
  return offsets;
}
