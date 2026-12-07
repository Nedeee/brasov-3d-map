import type { Geometry } from 'geojson';
import { computeSpread, distanceMeters, pointInGeometry, polygonContaining } from './geo';

const square: Geometry = {
  type: 'Polygon',
  coordinates: [
    [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [0, 0],
    ],
  ],
};

const withHole: Geometry = {
  type: 'Polygon',
  coordinates: [
    [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [0, 0],
    ],
    [
      [4, 4],
      [6, 4],
      [6, 6],
      [4, 6],
      [4, 4],
    ],
  ],
};

const two: Geometry = {
  type: 'MultiPolygon',
  coordinates: [
    [
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ],
    ],
    [
      [
        [5, 5],
        [6, 5],
        [6, 6],
        [5, 6],
        [5, 5],
      ],
    ],
  ],
};

describe('pointInGeometry', () => {
  it('finds points inside and outside a polygon', () => {
    expect(pointInGeometry(5, 5, square)).toBe(true);
    expect(pointInGeometry(11, 5, square)).toBe(false);
  });

  it('treats a hole as outside', () => {
    expect(pointInGeometry(5, 5, withHole)).toBe(false);
    expect(pointInGeometry(2, 2, withHole)).toBe(true);
  });

  it('handles multipolygons and ignores other geometry types', () => {
    expect(pointInGeometry(5.5, 5.5, two)).toBe(true);
    expect(pointInGeometry(3, 3, two)).toBe(false);
    expect(pointInGeometry(0, 0, { type: 'Point', coordinates: [0, 0] })).toBe(false);
  });
});

describe('polygonContaining', () => {
  it('returns only the polygon that holds the point, so a merged block shrinks to one building', () => {
    const part = polygonContaining(5.5, 5.5, two);
    expect(part?.type).toBe('Polygon');
    expect(part?.coordinates[0][0]).toEqual([5, 5]);
  });

  it('returns null when no polygon holds the point', () => {
    expect(polygonContaining(3, 3, two)).toBeNull();
    expect(polygonContaining(1, 1, { type: 'Point', coordinates: [1, 1] })).toBeNull();
  });
});

describe('distanceMeters', () => {
  it('is zero for the same point and about 111 km per degree of latitude', () => {
    expect(distanceMeters({ lat: 45, lng: 25 }, { lat: 45, lng: 25 })).toBe(0);
    expect(distanceMeters({ lat: 45, lng: 25 }, { lat: 46, lng: 25 })).toBeGreaterThan(111_000);
    expect(distanceMeters({ lat: 45, lng: 25 }, { lat: 46, lng: 25 })).toBeLessThan(111_400);
  });
});

describe('computeSpread', () => {
  const place = (slug: string, lat: number, lng: number) => ({ slug, lat, lng });

  it('keeps isolated places where they are', () => {
    const spread = computeSpread([place('a', 45.6, 25.5), place('b', 45.7, 25.6)]);
    expect(spread.get('a')).toBe(0);
    expect(spread.get('b')).toBe(0);
  });

  it('fans out places closer than the threshold, symmetrically', () => {
    const spread = computeSpread(
      [place('a', 45.6, 25.5), place('b', 45.6001, 25.5), place('c', 45.6002, 25.5)],
      45,
      26,
    );
    expect(spread.get('a')).toBe(-26);
    expect(spread.get('b')).toBe(0);
    expect(spread.get('c')).toBe(26);
  });

  it('is deterministic whatever the input order', () => {
    const list = [place('a', 45.6, 25.5), place('b', 45.6001, 25.5)];
    expect([...computeSpread(list)]).toEqual([...computeSpread([...list].reverse())]);
  });
});
