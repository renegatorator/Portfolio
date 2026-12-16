import { expect, test } from '@playwright/test';

type Bounds = {
  id: string;
  text: { left: number; right: number; top: number; bottom: number };
  logo: { left: number; right: number; top: number; bottom: number } | null;
  list: { left: number; top: number } | null;
};

const measure = async (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-experience]'));
    return rows.map((row) => {
      const period = row.querySelector('[data-period]');
      const logo = row.querySelector('[data-logo]');
      const list = row.querySelector('ul');
      const range = document.createRange();
      if (!period) {
        return null;
      }
      range.selectNodeContents(period);
      const text = range.getBoundingClientRect();
      const logoBox = logo?.getBoundingClientRect() ?? null;
      const listBox = list?.getBoundingClientRect() ?? null;
      return {
        id: row.dataset.experience ?? '',
        text: { left: text.left, right: text.right, top: text.top, bottom: text.bottom },
        logo: logoBox
          ? { left: logoBox.left, right: logoBox.right, top: logoBox.top, bottom: logoBox.bottom }
          : null,
        list: listBox ? { left: listBox.left, top: listBox.top } : null,
      };
    });
  });

test('experience dates stay clear of logos while columns sit side by side', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-experience="direct4me"]').waitFor();

  for (const width of [1440, 1100, 900, 760]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    const rows = (await measure(page)) as Array<Bounds | null>;
    for (const row of rows) {
      if (!row?.logo || !row.list) {
        continue;
      }
      const sideBySide = Math.abs(row.text.top - row.logo.top) < 48;
      if (!sideBySide) {
        expect(row.text.bottom).toBeLessThanOrEqual(row.logo.top + 4);
        continue;
      }
      expect(row.logo.left - row.text.right, `${row.id} at ${width}`).toBeGreaterThanOrEqual(16);
      expect(
        row.list.left - row.text.right,
        `${row.id} markers at ${width}`,
      ).toBeGreaterThanOrEqual(16);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const stacked = (await measure(page)) as Array<Bounds | null>;
  const direct = stacked.find((row) => row?.id === 'direct4me');
  expect(direct?.logo).toBeTruthy();
  expect(direct?.text.bottom ?? 0).toBeLessThanOrEqual((direct?.logo?.top ?? 0) + 4);
});

test('German experience dates stay clear of the Direct4.me logo', async ({ page }) => {
  await page.goto('/de');
  await page.locator('[data-experience="direct4me"]').waitFor();
  await page.setViewportSize({ width: 1100, height: 900 });
  const gap = await page.evaluate(() => {
    const row = document.querySelector<HTMLElement>('[data-experience="direct4me"]');
    const period = row?.querySelector('[data-period]');
    const logo = row?.querySelector('[data-logo]');
    if (!row || !period || !logo) {
      return null;
    }
    const range = document.createRange();
    range.selectNodeContents(period);
    const text = range.getBoundingClientRect();
    const mark = logo.getBoundingClientRect();
    return { gap: mark.left - text.right, sideBySide: Math.abs(text.top - mark.top) < 48 };
  });
  expect(gap?.sideBySide).toBe(true);
  expect(gap?.gap ?? 0).toBeGreaterThanOrEqual(16);
});
