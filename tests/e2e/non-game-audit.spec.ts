import { roomOptions, roomView } from './room-navigation.js';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
async function register(page: Page, nickname: string) {
  await page.goto('/'); await page.getByRole('button', { name: /Join free/ }).first().click();
  const form = page.getByRole('dialog', { name: 'Create a free account' });
  await form.getByLabel('Username', { exact: true }).fill(`audit_${nickname.toLowerCase()}_${Date.now().toString(36)}`);
  await form.getByLabel('Password', { exact: true }).fill('a unique audit account password');
  await form.getByLabel('Nickname', { exact: true }).fill(nickname); await form.getByRole('button', { name: 'Create my free account' }).click();
}
test('owners revoke invites and moderate chat; private exports and session controls work on phones', async ({ browser }) => {
  test.setTimeout(120000);
  const aContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const bContext = await browser.newContext();
  try {
    const a = await aContext.newPage(), b = await bContext.newPage(); await register(a, 'Avery'); await register(b, 'Blair');
    expect((await new AxeBuilder({ page: a }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await a.getByRole('button', { name: /^Profile for / }).first().click(); await a.getByRole('link', { name: 'Your people', exact: true }).click(); await a.getByRole('button', { name: /Invite a friend/ }).click();
    const link = await a.getByLabel('Private invitation link').inputValue(); await b.goto(link); await b.getByRole('button', { name: 'Accept friend invitation' }).click();
    await a.getByRole('link', { name: 'Dashboard', exact: true }).click(); await a.getByRole('button', { name: 'Create a room', exact: true }).click(); await a.getByLabel('Room name', { exact: true }).fill('Chat moderation room'); await a.getByRole('button', { name: 'Create our little room' }).click(); await expect(a.getByText('Room connected', { exact: true })).toBeVisible();
    await roomOptions(a, 'Invite someone');
    await a.getByRole('button', { name: 'Invite a friend', exact: true }).click();
    await a.getByLabel('Choose a friend', { exact: true }).selectOption({ label: 'Blair' }); await a.getByRole('button', { name: 'Send room invitation', exact: true }).click();
    await expect(a.getByRole('button', { name: 'Cancel invitation', exact: true })).toBeVisible(); await a.getByRole('button', { name: 'Cancel invitation', exact: true }).click(); await expect(a.getByRole('button', { name: 'Cancel invitation', exact: true })).toHaveCount(0);
    await a.getByRole('button', { name: 'Refresh membership code', exact: true }).click(); await expect(a.getByLabel('Membership code', { exact: true })).toHaveValue(/^[A-Z2-9]{10}$/);
    const code = await a.getByLabel('Membership code', { exact: true }).inputValue(); const revoked = await a.evaluate(async () => { const session = (await (await fetch('/api/session')).json()).data; return (await (await fetch('/api/command', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrf }, body: JSON.stringify({ commandId: crypto.randomUUID(), roomId: session.room.id, expectedRevision: session.room.revision, type: 'revokeCodes' }) })).json()).ok; }); expect(revoked).toBe(true);
    await b.goto(`/#invite=${code}`); await b.getByRole('button', { name: 'Join their room', exact: true }).click(); await expect(b.getByRole('dialog').getByRole('alert')).toContainText('invalid or has expired'); await b.getByRole('button', { name: 'Close dialog', exact: true }).click();
    await a.getByRole('button', { name: 'Refresh membership code', exact: true }).click(); await expect(a.getByLabel('Membership code', { exact: true })).toHaveValue(/^[A-Z2-9]{10}$/); const fresh = await a.getByLabel('Membership code', { exact: true }).inputValue();
    await b.goto(`/#invite=${fresh}`); await b.getByRole('button', { name: 'Join their room', exact: true }).click(); await expect(b.getByText('Room connected', { exact: true })).toBeVisible();
    await roomView(a, 'chat'); await roomView(b, 'chat');
    await b.getByLabel('Your message', { exact: true }).fill('Remove my message'); await b.getByRole('button', { name: 'Send message', exact: true }).click(); await expect(a.getByText('Remove my message', { exact: true })).toBeVisible();
    await b.getByLabel('Options for message by Blair', { exact: true }).click();
    await b.getByRole('button', { name: 'Delete message: Remove my message', exact: true }).click(); await expect(a.getByText('Remove my message', { exact: true })).toHaveCount(0);
    await roomView(a, 'chat');
    await a.getByLabel('Your message', { exact: true }).fill('Clear this history'); await a.getByRole('button', { name: 'Send message', exact: true }).click(); await expect(b.getByText('Clear this history', { exact: true })).toBeVisible();
    await roomOptions(a, 'Room settings');
    await a.getByRole('button', { name: 'Clear room chat', exact: true }).click(); await a.getByRole('button', { name: 'Confirm clear chat', exact: true }).click(); await expect(b.getByText('Clear this history', { exact: true })).toHaveCount(0);
    await roomView(a, 'chat');
    await a.getByLabel('Your message', { exact: true }).fill('Do not carry me into another room'); await a.getByRole('link', { name: 'Dashboard', exact: true }).click(); await a.getByRole('button', { name: 'Create a room', exact: true }).click(); await a.getByRole('button', { name: 'Create our little room' }).click(); await roomView(a, 'chat'); await expect(a.getByLabel('Your message', { exact: true })).toHaveValue('');
    await a.getByRole('button', { name: /^Profile for / }).first().click(); await a.getByRole('link', { name: 'Account settings', exact: true }).click();
    // Export/session endpoints remain supported; compact settings intentionally omit their old buttons.
    const current = (await (await a.request.get('/api/session')).json()).data;
    const headers = { Origin: 'http://localhost:3211', 'X-CSRF-Token': current.csrf };
    const exported = await a.request.post('/api/account/export', { headers, data: { confirm: true } });
    const exportedData = await exported.json(); expect(exportedData.ok).toBe(true);
    expect(exportedData.data.profile.nickname).toBe('Avery');
    expect(JSON.stringify(exportedData.data)).not.toContain('passwordHash');
    const controller = await browser.newContext();
    try {
      const guest = (await (await controller.request.get('http://localhost:3211/api/session')).json()).data;
      const login = await controller.request.post('http://localhost:3211/api/auth/login', { headers: { Origin: 'http://localhost:3211', 'X-CSRF-Token': guest.csrf }, data: { username: current.account.username, password: 'a unique audit account password' } });
      const controlling = (await login.json()).data;
      const signedOut = await controller.request.post('http://localhost:3211/api/auth/sign-out-others', { headers: { Origin: 'http://localhost:3211', 'X-CSRF-Token': controlling.csrf }, data: { confirm: true } });
      expect((await signedOut.json()).ok).toBe(true);
      await expect.poll(async () => (await (await a.request.get('/api/session')).json()).data.account).toBeNull();
      expect((await (await controller.request.get('http://localhost:3211/api/session')).json()).data.account.username).toBe(current.account.username);
    } finally { await controller.close(); }
    await a.goto('/'); await a.getByRole('button', { name: 'Sign in', exact: true }).click();
    const loginDialog = a.getByRole('dialog', { name: 'Sign in to Just Us' });
    await loginDialog.getByLabel('Username', { exact: true }).fill(current.account.username);
    await loginDialog.getByLabel('Password', { exact: true }).fill('a unique audit account password');
    await loginDialog.getByRole('button', { name: 'Sign in to my account' }).click();
    await a.getByRole('link', { name: 'Account settings', exact: true }).click();
    expect((await new AxeBuilder({ page: a }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await a.screenshot({ path: 'test-results/non-game-security-phone.png', fullPage: true });
    expect(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await a.getByRole('link', { name: 'Dashboard', exact: true }).click(); await a.getByRole('link', { name: 'Enter Chat moderation room', exact: true }).click(); await expect(a.getByText('Room connected', { exact: true })).toBeVisible();
    await roomOptions(b);
    await b.locator('.room-safety summary').click(); await b.getByRole('button', { name: 'Block Avery', exact: true }).click(); await b.getByRole('button', { name: 'Confirm block', exact: true }).click(); await expect(b.getByLabel('Your message', { exact: true })).toHaveCount(0);
    await b.getByRole('link', { name: 'Dashboard', exact: true }).click(); await expect(b.locator('.saved-room-card').filter({ hasText: 'Chat moderation room' })).toHaveCount(0);
  } finally { await aContext.close(); await bContext.close(); }
});
