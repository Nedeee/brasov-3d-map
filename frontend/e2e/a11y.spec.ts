import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

/** Automated accessibility checks (WCAG 2 A and AA). They complement, not replace, manual testing. */
async function violations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.length} nodes) ${v.nodes[0]?.target}`,
  );
}

// Reduced motion removes the colour fades, so axe never measures contrast in the middle of a transition.
test.use({ reducedMotion: 'reduce' });

for (const theme of ['day', 'night'] as const) {
  for (const lang of ['en', 'ro'] as const) {
    test(`no axe violations: ${theme} theme, ${lang}, map and popup`, async ({ app }) => {
      await app
        .getByRole('button', { name: theme === 'day' ? /^(Day|Zi)$/ : /^(Night|Noapte)$/ })
        .click();
      await app.getByRole('button', { name: lang.toUpperCase(), exact: true }).click();
      expect(await violations(app)).toEqual([]);

      await app.locator('.pin').first().dispatchEvent('click');
      await expect(app.getByRole('dialog')).toBeVisible();
      expect(await violations(app)).toEqual([]);
    });
  }
}

test('no axe violations with the places list open', async ({ app }) => {
  await app
    .getByRole('button', { name: /places|locuri/i })
    .first()
    .click();
  await expect(app.locator('app-places-list')).toBeVisible();
  expect(await violations(app)).toEqual([]);
});
