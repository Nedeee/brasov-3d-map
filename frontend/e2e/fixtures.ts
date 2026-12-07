import { test as base, expect, type Page, type Route } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** The real dataset, shaped like the API response, so the tests exercise the same 21 places. */
export const PLACES = (
  JSON.parse(
    readFileSync(resolve(process.cwd(), '../backend/places/data/places.json'), 'utf-8'),
  ) as Record<string, any>[]
).map((p) => ({
  slug: p['slug'],
  category: p['category'],
  lat: p['latitude'],
  lng: p['longitude'],
  name: p['name'],
  description: p['description'],
  address: p['address'],
  openingHours: p['opening_hours'],
}));

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

/** Replaces every network dependency (API, vector tiles, glyphs, terrain) with local answers. */
export async function mockNetwork(
  page: Page,
  options: { api?: 'ok' | 'error' } = {},
): Promise<void> {
  await page.route('**/api/places/**', (route) =>
    options.api === 'error' ? json(route, { error: 'down' }, 500) : json(route, { places: PLACES }),
  );
  await page.route('https://tiles.openfreemap.org/planet', (route) =>
    json(route, {
      tilejson: '2.2.0',
      tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.pbf'],
      minzoom: 0,
      maxzoom: 14,
    }),
  );
  await page.route('https://tiles.openfreemap.org/tiles/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/x-protobuf', body: '' }),
  );
  await page.route('https://tiles.openfreemap.org/fonts/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/x-protobuf', body: '' }),
  );
  // No elevation data: the terrain stays flat and the test needs no network.
  await page.route('https://s3.amazonaws.com/elevation-tiles-prod/**', (route) =>
    route.fulfill({ status: 404, body: '' }),
  );
}

/**
 * Selects a place by clicking its pin element directly. At the overview zoom neighbouring pins in the old town overlap
 * (a documented limitation; the places list is the alternative), so a pointer click would hit the pin on top.
 */
export async function clickPin(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');
}

export const test = base.extend<{ app: Page }>({
  app: async ({ page }, use) => {
    await mockNetwork(page);
    await page.addInitScript(() => localStorage.setItem('brasov-map-hint-dismissed', '1'));
    await page.goto('/');
    await page.locator('app-map-controls').waitFor({ timeout: 30_000 });
    await use(page);
  },
});

export { expect };
