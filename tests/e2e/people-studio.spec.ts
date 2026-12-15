import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function register(page: Page, nickname: string) {
  await page.goto('/'); await page.getByRole('button', { name: /Join free/ }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Create a free account' });
  await dialog.getByLabel('Username', { exact: true }).fill(`${nickname.toLowerCase()}_${Date.now().toString(36)}`);
  await dialog.getByLabel('Password', { exact: true }).fill('a unique browser test password');
  await dialog.getByLabel('Nickname', { exact: true }).fill(nickname);
  await dialog.getByRole('button', { name: 'Create my free account' }).click();
  await page.getByRole('button', { name: /^Profile for / }).first().click();
}
const a11y = async (page: Page) => {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => `${n.target}: ${n.failureSummary}`) }))).toEqual([]);
};
test('two accounts accept a special connection, keep labels private, and share custom art in a themed room', async ({ browser }) => {
  test.setTimeout(90000);
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage(), b = await mobile.newPage();
  await register(a, 'Alex'); await register(b, 'Sam');
  await a.getByRole('link', { name: 'Your people', exact: true }).click();
  await a.getByRole('button', { name: /Invite my special person/ }).click();
  const invitation = await a.getByLabel('Private invitation link', { exact: true }).inputValue();
  await b.goto(invitation);
  await b.getByRole('button', { name: 'Accept special-person invitation' }).click();
  await expect(b.getByRole('heading', { name: 'Alex', exact: true })).toBeVisible();
  await a.reload(); await a.getByRole('link', { name: 'Your people', exact: true }).click();
  await expect(a.getByRole('heading', { name: 'Sam', exact: true })).toBeVisible();
  for (const [kind, name] of [['special-person', 'My love'], ['friends', 'Good company']]) {
    await a.getByRole('button', { name: `Rename ${kind} category`, exact: true }).click();
    await a.getByLabel('Category name', { exact: true }).fill(name);
    await a.locator('.category-title-form').getByRole('button', { name: 'Save', exact: true }).click();
    await expect(a.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await a.getByLabel(/Your pet name for them/).fill('Sunshine');
  await a.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(a.getByRole('heading', { name: 'Sunshine', exact: true })).toBeVisible();
  await b.reload(); await b.getByRole('link', { name: 'Your people', exact: true }).click();
  await expect(b.getByText('Sunshine', { exact: true })).toHaveCount(0);
  await expect(b.getByRole('heading', { name: 'My special person', exact: true })).toBeVisible();
  await a11y(b); await b.screenshot({ path: 'test-results/people-phone.png', fullPage: true });
  await a.getByRole('button', { name: /^Profile for / }).click();
  await a.setViewportSize({ width: 1024, height: 900 });
  await a.getByRole('button', { name: 'Draw custom avatar', exact: true }).click();
  await a.getByRole('button', { name: 'Ink', exact: true }).click();
  await a.getByRole('group', { name: 'Pixel canvas', exact: true }).focus();
  await a.keyboard.press('ArrowRight'); await a.keyboard.press('Space');
  await a.getByRole('button', { name: /Undo/ }).click(); await a.getByRole('button', { name: /Redo/ }).click();
  await a.getByRole('button', { name: 'Done — save avatar', exact: true }).click();
  await expect(a.getByText('Your custom avatar is saved.', { exact: true })).toBeVisible();
  const saved = await a.evaluate(async () => (await (await fetch('/api/session')).json()).data.account.avatarDesign);
  expect(saved.pixels).toHaveLength(576); expect(saved.pixels[1]).toBe(1);
  await a11y(a); await a.screenshot({ path: 'test-results/studio-tablet.png', fullPage: true });
  await a.getByRole('link', { name: 'Dashboard', exact: true }).click();
  await a.getByRole('button', { name: 'Create a room', exact: true }).click();
  await a.getByRole('button', { name: 'Create our little room' }).click();
  await expect(a.getByText('Room connected', { exact: true })).toBeVisible();
  const code = await a.getByTestId('room-code').inputValue();
  await b.getByRole('link', { name: 'Dashboard', exact: true }).click();
  await b.getByRole('button', { name: 'Join by code', exact: true }).click();
  await b.getByLabel('Room code or invite link').fill(code); await b.getByRole('button', { name: 'Join their room' }).click();
  await expect(a.getByText('2 / 4 HERE', { exact: true })).toBeVisible();
  await expect(a.locator('.room-name').filter({ hasText: 'Sunshine' })).toBeVisible();
  await expect(b.locator('.room-name').filter({ hasText: 'Sunshine' })).toHaveCount(0);
  await expect(b.locator('.room-seat-1 .custom-avatar')).toBeVisible();
  await a.getByRole('button', { name: 'sunset room theme', exact: true }).click();
  await expect(b.locator('.room-interior.theme-sunset')).toBeVisible();
  await expect(b.getByRole('button', { name: 'midnight room theme' })).toHaveCount(0);
  await a11y(b); await b.screenshot({ path: 'test-results/room-interior-phone.png', fullPage: true });
  await a.setViewportSize({ width: 1440, height: 1000 }); await a.screenshot({ path: 'test-results/room-interior-desktop.png', fullPage: true });
  await b.setViewportSize({ width: 768, height: 1024 }); await b.screenshot({ path: 'test-results/room-interior-tablet.png', fullPage: true });
  await b.setViewportSize({ width: 320, height: 720 }); expect(await b.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await desktop.close(); await mobile.close();
});
