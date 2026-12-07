import { clickPin, expect, mockNetwork, PLACES, test } from './fixtures';

test.describe('places and popup', () => {
  test('shows the shell, 21 pins as buttons and the map controls', async ({ app }) => {
    await expect(app.getByRole('heading', { level: 1 })).toContainText('Brașov');
    await expect(app.locator('.pin')).toHaveCount(PLACES.length);
    await expect(app.getByRole('button', { name: 'Black Church' })).toBeVisible();
    for (const name of ['Zoom in', 'Zoom out', 'Reset view', 'Reset north']) {
      await expect(app.getByRole('button', { name })).toBeVisible();
    }
  });

  test('selecting a pin opens a named dialog with focus in it; Escape closes it and returns focus to the pin', async ({
    app,
  }) => {
    const pin = app.getByRole('button', { name: 'Black Church' });
    await clickPin(app, 'Black Church');
    const dialog = app.getByRole('dialog', { name: 'Black Church' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await expect(dialog.getByText('Address')).toBeVisible();
    await expect(dialog.getByText('Opening hours')).toBeVisible();
    await expect(app.getByText('Not listed, check on site')).toBeVisible();

    await app.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(pin).toBeFocused();
  });

  test('only one popup exists at a time', async ({ app }) => {
    await clickPin(app, 'Black Church');
    await expect(app.getByRole('dialog', { name: 'Black Church' })).toBeVisible();
    await clickPin(app, 'Black Tower');
    await expect(app.getByRole('dialog', { name: 'Black Tower' })).toBeVisible();
    await expect(app.getByRole('dialog')).toHaveCount(1);
  });

  test('a pin can be operated from the keyboard', async ({ app }) => {
    await app.getByRole('button', { name: 'Council House' }).focus();
    await app.keyboard.press('Enter');
    await expect(app.getByRole('dialog', { name: 'Council House' })).toBeVisible();
  });
});

test.describe('language and theme', () => {
  test('switching language updates pins and keeps the open popup', async ({ app }) => {
    await clickPin(app, 'Black Church');
    await expect(app.getByRole('dialog', { name: 'Black Church' })).toBeVisible();
    await app.getByRole('button', { name: 'RO', exact: true }).click();
    await expect(app.getByRole('dialog', { name: 'Biserica Neagră' })).toBeVisible();
    await expect(app.getByRole('button', { name: 'Biserica Neagră' }).first()).toBeAttached();
    await expect(app.locator('html')).toHaveAttribute('lang', 'ro');
  });

  test('the choice of theme changes the design tokens and is remembered', async ({ app }) => {
    const land = () =>
      app.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--map-land').trim(),
      );
    await clickPin(app, 'Day');
    expect(await land()).toBe('#efe9dc');
    await clickPin(app, 'Night');
    expect(await land()).toBe('#0d1824');
    await app.reload();
    await app.locator('app-map-controls').waitFor();
    expect(await land()).toBe('#0d1824');
  });
});

test.describe('places list', () => {
  test('lists every place, filters by category and selects from the list', async ({ app }) => {
    await app
      .getByRole('button', { name: /places|locuri/i })
      .first()
      .click();
    const list = app.locator('app-places-list');
    await expect(list.getByRole('status')).toContainText(`${PLACES.length}`);

    await list.getByRole('button', { name: 'Museum', exact: true }).click();
    const museums = PLACES.filter((p) => p.category === 'museum').length;
    await expect(list.getByRole('status')).toContainText(`${museums}`);
    await expect(app.locator('.pin-wrap:visible')).toHaveCount(museums);

    await list.getByRole('button', { name: /Council House/ }).click();
    await expect(app.getByRole('dialog', { name: 'Council House' })).toBeVisible();
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('motion tokens collapse to zero and the camera jumps', async ({ app }) => {
    const base = await app.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--dur-base').trim(),
    );
    expect(base).toBe('0ms');
    await clickPin(app, 'Black Church');
    await expect(app.getByRole('dialog', { name: 'Black Church' })).toBeVisible({ timeout: 1500 });
    const zoom = await app.evaluate(() =>
      (window as unknown as { __map: { getZoom(): number } }).__map.getZoom(),
    );
    expect(zoom).toBeGreaterThanOrEqual(16.2);
  });
});

test.describe('failure states', () => {
  test('a failing API shows an error with a working retry', async ({ page }) => {
    await mockNetwork(page, { api: 'error' });
    await page.goto('/');
    await expect(page.getByRole('alert')).toContainText('Could not load the places');
    await mockNetwork(page);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator('app-map-controls')).toBeVisible({ timeout: 30_000 });
  });

  test('a map that never answers shows the map error after 20 seconds', async ({ page }) => {
    await mockNetwork(page);
    await page.route('https://tiles.openfreemap.org/planet', (route) => route.abort());
    await page.clock.install();
    await page.goto('/');
    await page.getByRole('region', { name: /map/i }).first().waitFor();
    await page.clock.fastForward(21_000);
    await expect(page.getByRole('alert')).toContainText('Could not load the map');
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  });
});
