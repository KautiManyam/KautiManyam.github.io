import { expect, test } from '@playwright/test';

test('recruiter essentials, project evidence, and resume are available', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/?view=classic');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kautilya Manyam.');
  for (const name of ['Resume PDF', 'GitHub', 'LinkedIn', 'Email']) {
    const link = page.locator('#home').getByRole('link', { name, exact: true });
    await expect(link).toBeVisible();
    const box = await link.boundingBox();
    expect(box!.y + box!.height).toBeLessThan(900);
  }
  await expect(page.locator('main section')).toHaveCount(9);
  await expect(page.locator('#roots')).toContainText('97% accuracy in 44ms on project tests');
  await expect(page.locator('#roots')).toContainText('endpointing delay');
  await expect(page.locator('#data')).toContainText('95% accuracy on 20 tests');
  await expect(page.locator('#campus')).toContainText('Varsity tennis captain');
  await expect(page.locator('#campus')).toContainText('not yet a Theta Tau candidate chapter');
  await expect(page.locator('a[href="TODO"]')).toHaveCount(0);
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/—|orchestrated|minecraft|404[-.]789/i);
  const resume = await request.get('/resume.pdf');
  expect(resume.ok()).toBeTruthy(); expect(resume.headers()['content-type']).toContain('pdf');
  expect(errors).toEqual([]);
});

test('classic preference, reduced motion, and blocked storage are safe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'World view' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'World view' }).click();
  await page.getByRole('button', { name: 'Classic view' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'World view' })).toBeVisible();
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage unavailable'); } }); });
  await page.reload();
  await page.getByRole('button', { name: 'Classic view' }).click();
  await expect(page.locator('#home h1')).toBeVisible();
});

test('command palette, keyboard navigation, and day/night controls work', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('/');
  await expect(page.getByRole('dialog')).toBeVisible();
  const input = page.getByRole('textbox', { name: 'Search commands' });
  await input.fill('/time night'); await input.press('Enter');
  await expect(page.getByRole('button', { name: 'Switch to day', exact: true })).toBeVisible();
  await page.keyboard.press('/'); await input.fill('/tp contact'); await input.press('Enter');
  await expect(page.locator('#contact h2')).toBeInViewport({ timeout: 10000 });
  await page.keyboard.press('1');
  await expect(page.locator('#home h1')).toBeInViewport({ timeout: 10000 });
  await page.keyboard.press('s');
  await expect(page.getByRole('button', { name: 'World view' })).toBeVisible();
  await page.keyboard.press('/'); await input.fill('nothing-matches');
  await expect(page.getByText('No matching commands. Try /tp contact or /classic.')).toBeVisible();
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('mobile is readable without horizontal overflow and all four links fit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const name of ['Resume PDF', 'GitHub', 'LinkedIn', 'Email']) {
    const box = await page.locator('#home').getByRole('link', { name, exact: true }).boundingBox();
    expect(box!.y + box!.height).toBeLessThan(700);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await page.getByRole('button', { name: 'Classic view' }).click();
  await page.getByRole('link', { name: '8 Skills' }).click();
  await page.getByRole('button', { name: 'Redis', exact: true }).click();
  await expect(page.locator('#skill-detail')).toContainText('Authorized repeat-query caching.');
  await page.screenshot({ path: `artifacts/mobile-skills-${test.info().project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test('WebGL failure falls back to the original scene image with all content intact', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      if (/webgl/.test(type)) return null;
      return original.apply(this, [type, ...args] as Parameters<typeof original>);
    } as typeof original;
  });
  await page.goto('/');
  await expect(page.getByText('Scenic mode ·')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('main section')).toHaveCount(9);
  await expect(page.locator('img[src="./world-fallback.png"]')).toBeVisible();
});

test('terrain edits, signature, scene traversal, and copying email work', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Detailed GPU interactions use Chrome; other browsers cover the accessible fallback.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/'); await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(1800);
  await page.evaluate(() => { (window as unknown as { blockEdits: number }).blockEdits = 0; window.addEventListener('kauti-block', () => { (window as unknown as { blockEdits: number }).blockEdits++; }); });
  await page.mouse.click(1130, 585);
  await expect.poll(() => page.evaluate(() => (window as unknown as { blockEdits: number }).blockEdits)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Switch to place blocks' }).click();
  await page.mouse.click(1130, 590);
  await expect.poll(() => page.evaluate(() => (window as unknown as { blockEdits: number }).blockEdits)).toBeGreaterThan(1);
  await page.keyboard.press('b'); await expect(page.getByText('A little signature, one block at a time.')).toBeVisible();
  for (const id of ['research', 'roots', 'engine', 'data', 'racing', 'campus', 'skills', 'contact']) {
    await page.evaluate(id => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), id);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `artifacts/biome-${id}.png` });
  }
  await page.getByRole('button', { name: 'Copy email', exact: true }).click();
  await expect(page.getByText('Email copied to clipboard.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('kauti.maanyam@gmail.com');
});
