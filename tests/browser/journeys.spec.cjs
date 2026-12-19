const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs/promises');
const N = require('../../dist/planner-core.js');
async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}
async function sample(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore a sample home' }).click();
  await expect(page.locator('.option-card')).toHaveCount(3);
}
async function next(page) { await page.getByRole('button', { name: 'Continue', exact: false }).click(); }
test('mobile-first family journey, all views, save, refresh, export, import and PDF', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Not just a house/ })).toBeVisible();
  await noOverflow(page);
  await page.screenshot({ path: testInfo.outputPath('discover.png') });
  await page.getByRole('link', { name: 'Let’s plan my home' }).click();
  await page.locator('#name').fill('Namma Mane');
  await page.locator('#city').selectOption('Kochi');
  await page.locator('#width').fill('40');
  await page.locator('#depth').fill('70');
  await page.locator('#road').selectOption('North');
  await next(page);
  await page.locator('#bedrooms').fill('3');
  await page.locator('[data-field="parking"]').check();
  await page.locator('[data-field="stairs"]').check();
  await page.locator('#notes').fill('Parents need a quiet room. Please review step-free access.');
  await next(page);
  await page.getByRole('button', { name: /Earth & jaali/ }).click();
  await page.locator('#vastu').selectOption('priority');
  await next(page);
  await page.locator('#budget').fill('80');
  await page.locator('#tax').fill('5');
  await page.getByRole('button', { name: 'Explore my home' }).click();
  await expect(page.getByRole('heading', { name: 'Namma Mane', exact: true })).toBeVisible();
  await expect(page.locator('.option-card')).toHaveCount(3);
  await expect(page.locator('#workspace-content')).toContainText('Future stair zone');
  await expect(page.locator('#workspace-content')).toContainText('Bedroom 3');
  await noOverflow(page);
  await page.locator('.workspace-panel').screenshot({ path: testInfo.outputPath('floor-plan.png') });
  await page.locator('[data-option="court"]').click();
  await expect(page.locator('[data-option="court"]')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Enlarge plan' }).click();
  await expect(page.locator('#plan-scroll')).toHaveClass(/zoomed/);
  await noOverflow(page);
  await page.locator('[data-tab="budget"]').click();
  await expect(page.locator('#workspace-content')).toContainText('Contingency (10%)');
  await expect(page.locator('#workspace-content')).toContainText('User-set tax allowance (5%)');
  await page.locator('[data-tab="vastu"]').click();
  await expect(page.locator('#workspace-content')).toContainText('Road: North');
  await expect(page.locator('.vastu-check')).toHaveCount(3);
  await page.locator('[data-tab="journey"]').click();
  await page.locator('[data-check="survey"]').check();
  await expect(page.locator('.journey-progress')).toContainText('1 / 12');
  await page.getByRole('button', { name: 'Save this home' }).click();
  await expect(page.locator('#toast')).toContainText('Home saved');
  const share = await page.getByRole('link', { name: 'Share summary on WhatsApp' }).getAttribute('href');
  expect(decodeURIComponent(share)).toContain('Namma Mane');
  expect(decodeURIComponent(share)).not.toContain('Parents need');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download project backup' }).click();
  const download = await downloadPromise;
  const backup = testInfo.outputPath('home.json');
  await download.saveAs(backup);
  const exported = JSON.parse(await fs.readFile(backup, 'utf8'));
  expect(exported.brief.city).toBe('Kochi');
  expect(exported.optionId).toBe('court');
  expect(exported.completed).toContain('survey');
  await page.locator('[data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await page.reload();
  await page.getByRole('button', { name: 'Open home' }).click();
  await expect(page.getByRole('heading', { name: 'Namma Mane', exact: true })).toBeVisible();
  await expect(page.locator('[data-option="court"]')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Architect brief / PDF' }).click();
  await expect(page.locator('.architect-report')).toContainText('NOT FOR CONSTRUCTION');
  await expect(page.locator('.architect-report')).toContainText('Parents need a quiet room');
  await page.pdf({ path: testInfo.outputPath('architect-brief.pdf'), format: 'A4', printBackground: true });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.bottom-nav')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.locator('[data-nav="saved"]').click();
  await page.locator('#import-file').setInputFiles(backup);
  await expect(page.getByRole('heading', { name: 'Namma Mane', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Save this home' }).click();
  await page.locator('[data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(2);
  expect(errors).toEqual([]);
});
test('measurement switching and draft resume do not reinterpret feet as metres', async ({ page }) => {
  await page.goto('/#brief');
  await page.locator('#width').fill('40');
  await page.locator('#unit').selectOption('m');
  await expect(page.locator('#width')).toHaveValue('12.19');
  await page.reload();
  await expect(page.locator('#width')).toHaveValue('12.19');
  await page.locator('#unit').selectOption('ft');
  await expect(page.locator('#width')).toHaveValue('40');
  await next(page);
  await page.locator('#bedrooms').fill('4');
  await page.reload();
  await expect(page.locator('#bedrooms')).toHaveValue('4');
  await noOverflow(page);
});
test('invalid and infeasible briefs have a helpful recovery instead of a false plan', async ({ page }) => {
  await page.goto('/#brief');
  await page.locator('#width').fill('0');
  await next(page);
  await expect(page.locator('#width')).toBeVisible();
  await page.locator('#width').fill('20');
  await page.locator('#depth').fill('25');
  await next(page);
  await page.locator('#bedrooms').fill('4');
  await page.locator('[data-field="parking"]').check();
  await next(page);
  await next(page);
  await page.getByRole('button', { name: 'Explore my home' }).click();
  await expect(page.getByRole('heading', { name: 'This brief needs a little rethinking.' })).toBeVisible();
  await expect(page.locator('main')).toContainText('Do not reduce required local setbacks');
  await page.getByRole('button', { name: 'Review rooms & plot' }).click();
  await expect(page.locator('#width')).toHaveValue('20');
});
test('rounded metre input accepts the displayed measurement boundaries', async ({ page }) => {
  await page.goto('/#brief');
  await page.locator('#unit').selectOption('m');
  await page.locator('#width').fill('36.58');
  await next(page);
  await expect(page.locator('#bedrooms')).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: false }).click();
  await page.locator('#unit').selectOption('ft');
  await expect(page.locator('#width')).toHaveValue('120');
});
test('safe project import rejects bad data and displays markup as text', async ({ page }) => {
  await page.goto('/#saved');
  await page.locator('#import-file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"version":2}') });
  await expect(page.locator('#toast')).toContainText('not a supported');
  const p = N.project({ ...N.defaults, name: '<img src=x onerror=alert(1)>', notes: '<script>throw 1</script>' });
  await page.locator('#import-file').setInputFiles({ name: 'home.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(p)) });
  await expect(page.locator('.page-heading h1')).toHaveText(p.brief.name);
  await expect(page.locator('main img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Save this home' }).click();
  await page.locator('[data-nav="saved"]').click();
  await page.getByRole('button', { name: 'Duplicate', exact: true }).click();
  await expect(page.locator('.page-heading h1')).toContainText('copy');
  await page.getByRole('button', { name: 'Save this home' }).click();
  await page.locator('[data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Remove', exact: true }).first().click();
  await page.getByRole('button', { name: 'Keep home' }).click();
  await expect(page.locator('.saved-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Remove', exact: true }).first().click();
  await page.getByRole('button', { name: 'Remove saved home' }).click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
});
test('short brief helper applies supported details and explains unsupported language', async ({ page }) => {
  await page.goto('/#brief');
  await page.getByText('Already have a short brief?', { exact: true }).click();
  await page.locator('#quick-brief').fill('40 by 60 ft, 3 BHK, north-east facing, Kochi, budget 60 lakh, pooja, parking');
  await page.getByRole('button', { name: 'Apply recognised details' }).click();
  await expect(page.locator('#width')).toHaveValue('40');
  await expect(page.locator('#city')).toHaveValue('Kochi');
  await expect(page.locator('#form-errors')).toContainText('ambiguous or diagonal');
  await expect(page.locator('#form-errors')).toContainText('Review every field');
});
test('offline shell supports reload and saved home access after an online visit', async ({ page, context }) => {
  await sample(page);
  await page.getByRole('button', { name: 'Save this home' }).click();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Our family home', exact: true })).toBeVisible();
  await page.locator('[data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await context.setOffline(false);
});
test('storage failures are explicit and do not break planning or backups', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () { throw new DOMException('Storage blocked', 'QuotaExceededError'); };
  });
  await sample(page);
  await page.getByRole('button', { name: 'Save this home' }).click();
  await expect(page.locator('#toast')).toContainText('Could not save');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download project backup' }).click();
  await download;
  await page.locator('[data-nav="brief"]').click();
  await expect(page.locator('#draft-status')).toContainText('Storage unavailable');
});
test('corrupted saves are not overwritten', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('buildmynest.projects.v2', '{broken'));
  await sample(page);
  await page.getByRole('button', { name: 'Save this home' }).click();
  await expect(page.locator('#toast')).toContainText('has not been changed');
  expect(await page.evaluate(() => localStorage.getItem('buildmynest.projects.v2'))).toBe('{broken');
});
test('narrow screens have no page overflow across all project views', async ({ page }) => {
  for (const width of [320, 360, 393, 768]) {
    await page.setViewportSize({ width, height: 852 });
    await page.goto('/');
    await noOverflow(page);
    await sample(page);
    for (const tab of ['plan', 'budget', 'vastu', 'journey']) {
      await page.locator(`[data-tab="${tab}"]`).click();
      await noOverflow(page);
    }
    await page.locator('[data-nav="brief"]').click();
    await noOverflow(page);
    await page.locator('[data-nav="saved"]').click();
    await noOverflow(page);
  }
});
test('starting a sample never silently replaces a personalised draft', async ({ page }) => {
  await page.goto('/#brief');
  await page.locator('#name').fill('Keep this family brief');
  await page.locator('[data-nav="home"]').click();
  await page.getByRole('button', { name: 'Explore a sample home' }).click();
  await expect(page.locator('#confirm-dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Keep current draft' }).click();
  await page.locator('[data-nav="brief"]').click();
  await expect(page.locator('#name')).toHaveValue('Keep this family brief');
});
test('key screens meet automated WCAG A/AA checks', async ({ page }) => {
  async function audit() {
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
  }
  for (const route of ['/', '/#brief', '/#workspace', '/#saved']) {
    await page.goto(route);
    await audit();
  }
  await page.goto('/#brief');
  for (let i = 0; i < 3; i++) { await next(page); await audit(); }
  await page.getByRole('button', { name: 'Explore my home' }).click();
  for (const tab of ['budget', 'vastu', 'journey']) {
    await page.locator(`[data-tab="${tab}"]`).click();
    await audit();
  }
});
test('production shell is lightweight and does not eagerly fetch legacy visual bundles', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/');
  expect(requests.some(url => /three\.min|room[0-3]\.css|photos\.css|\/v[0-4]\.js/.test(url))).toBe(false);
  const manifest = await (await page.request.get('/manifest.webmanifest')).json();
  expect(manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true);
  for (const icon of manifest.icons) expect((await page.request.get('/' + icon.src)).ok()).toBe(true);
});
test('original saved designs and visual-studio wiring remain available separately', async ({ page }) => {
  const legacy = { w: 36, d: 60, beds: 3, face: 'West', side: 3, front: 5, rear: 3, rate: 2200, style: 2, finish: 2, mirror: 0 };
  await page.goto('/');
  await page.evaluate(p => localStorage.setItem('nests', JSON.stringify([p])), legacy);
  await page.goto('/reference-studio.html#saved');
  await expect(page.locator('.card')).toHaveCount(1);
  await page.locator('.card').click();
  await page.getByRole('button', { name: 'Floor plan', exact: true }).click();
  await expect(page.locator('#drawing')).toContainText('Bed 3');
  await page.getByRole('button', { name: 'MEP', exact: true }).click();
  await page.getByRole('button', { name: 'Plumbing', exact: true }).click();
  await expect(page.locator('#drawing circle')).toHaveCount(2);
  await page.getByRole('button', { name: 'Engineer brief' }).click();
  await expect(page.locator('#report')).toContainText('For professional review only');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('link', { name: 'Back to your home planner', exact: false }).click();
  await expect(page.getByRole('heading', { name: /Not just a house/ })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('nests')))).toEqual([legacy]);
});
