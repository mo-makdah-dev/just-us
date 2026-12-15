import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { roomOptions } from './room-navigation.js';
async function create(page: Page, name: string) {
  await page.goto('/'); await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await page.getByLabel('What should we call you?').fill(name); await page.getByRole('button', { name: 'Create our little room' }).click();
  await expect(page.getByText('Room connected', { exact: true })).toBeVisible();
}
async function join(page: Page, code: string, name: string, signedIn = false) {
  await page.goto(`/#invite=${code}`);
  if (!signedIn) await page.getByRole('button', { name: 'Join as a guest', exact: true }).click();
  await page.getByLabel('What should we call you?').fill(name);
  await page.getByRole('button', { name: signedIn ? 'Join their room' : 'Join as a visitor', exact: true }).click();
  await expect(page.getByText('Room connected', { exact: true })).toBeVisible();
}
async function snapshot(page: Page) { return page.evaluate(async () => (await (await fetch('/api/session')).json()).data.room.gameSession.game); }
async function openGame(page: Page) {
  await page.getByRole('button', { name: 'Open game library' }).click(); await page.getByRole('button', { name: 'Play Tic-tac-toe', exact: true }).click();
  await expect(page.getByRole('group', { name: 'How are we playing?' })).toBeVisible();
}
async function takeSeat(page: Page) {
  await page.getByRole('button', { name: 'Watch Tic-tac-toe', exact: true }).click();
  await page.getByRole('button', { name: 'Join game', exact: true }).click();
  await expect(page.locator('.waiting-seat.is-self.is-ready')).toHaveCount(1);
}
async function signup(page: Page, name: string) {
  await page.goto('/'); await page.getByRole('button', { name: 'Join free', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Create a free account' });
  await dialog.getByLabel('Username', { exact: true }).fill(`ttt_${name}_${Date.now()}`);
  await dialog.getByLabel('Password', { exact: true }).fill('a unique game test password');
  await dialog.getByLabel('Nickname', { exact: true }).fill(name); await dialog.getByRole('button', { name: 'Create my free account' }).click();
  await expect(page).toHaveURL(/dashboard$/);
}
async function win(host: Page, players: Record<string, Page>, refresh?: Page) {
  for (const [index, cell] of [0, 3, 1, 4, 2].entries()) {
    const game = await snapshot(host), actor = players[game.match.turn === 'X' ? game.match.x.name : game.match.o.name];
    const button = actor.getByRole('button', { name: `Row ${Math.floor(cell / 3) + 1}, column ${cell % 3 + 1}: empty`, exact: true });
    await expect(button).toBeEnabled(); await button.click();
    await expect.poll(async () => (await snapshot(host)).match.board[cell]).toBe(index % 2 ? 'O' : 'X');
    if (index === 1 && refresh) { await refresh.reload(); await expect(refresh.getByText('Room connected', { exact: true })).toBeVisible(); await refresh.getByRole('button', { name: 'Watch Tic-tac-toe', exact: true }).click(); await expect(refresh.getByRole('button', { name: 'Row 1, column 1: X', exact: true })).toBeVisible(); }
  }
  const completed = (await snapshot(host)).match;
  expect(completed.status).toBe('won'); expect(completed.winner).toBe(completed.x.id); expect(completed.line).toEqual([0, 1, 2]);
}

test('guest players choose seats while the owner spectates; refresh, rematch and forfeits preserve guest score policy', async ({ browser }) => {
  test.setTimeout(90000);
  const contexts = await Promise.all([browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), browser.newContext(), browser.newContext({ viewport: { width: 320, height: 740 } })]);
  const [a, b, c] = await Promise.all(contexts.map(c => c.newPage()));
  try {
    await create(a, 'Alex'); await join(b, await a.getByLabel('Visitor code', { exact: true }).inputValue(), 'Blair');
    await roomOptions(a, 'Invite someone'); await a.getByRole('button', { name: 'Refresh visitor code', exact: true }).click();
    await expect(a.getByLabel('Visitor code', { exact: true })).toHaveValue(/^[A-Z2-9]{10}$/);
    await join(c, await a.getByLabel('Visitor code', { exact: true }).inputValue(), 'Casey');
    await openGame(a); await a.getByRole('button', { name: 'Leave my game seat', exact: true }).click();
    await takeSeat(b); await takeSeat(c);
    await expect(a.locator('.waiting-seat.is-ready')).toHaveCount(2);
    await a.getByRole('button', { name: 'Start game', exact: true }).click();
    await expect(a.getByRole('button', { name: 'Row 1, column 1: empty', exact: true })).toBeDisabled();
    const players = { Blair: b, Casey: c };
    await win(a, players, c);
    const originalX = (await snapshot(a)).match.x.id;
    await a.getByText('Room scoreboard', { exact: true }).click();
    expect((await snapshot(a)).scores).toEqual([]);
    await expect(a.locator('.game-scores tbody tr')).toHaveCount(0);
    expect((await new AxeBuilder({ page: a }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    expect(await c.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await a.getByRole('button', { name: 'Play again', exact: true }).click();
    await expect.poll(async () => (await snapshot(a)).match.o.id).toBe(originalX);
    const game = await snapshot(a), resigning = players[game.match.o.name as keyof typeof players];
    await resigning.getByRole('button', { name: 'Resign this match' }).click(); await resigning.getByRole('button', { name: 'Confirm resign', exact: true }).click();
    await expect.poll(async () => (await snapshot(a)).match.status).toBe('forfeit');
    expect((await snapshot(a)).scores).toEqual([]);
  } finally { await Promise.all(contexts.map(c => c.close())); }
});

for (const mode of ['League', 'Knockout'] as const) test(`${mode} completes fixtures and retains account scores across reloads`, async ({ browser }) => {
  test.setTimeout(90000);
  const ca = await browser.newContext(), cb = await browser.newContext(); const a = await ca.newPage(), b = await cb.newPage();
  try {
    await signup(a, 'Avery'); await signup(b, 'Blair'); await create(a, 'Avery');
    await join(b, await a.getByLabel('Visitor code', { exact: true }).inputValue(), 'Blair', true); await openGame(a);
    await a.getByRole('radio', { name: new RegExp(mode) }).check();
    await takeSeat(b); await expect(a.locator('.waiting-seat.is-ready')).toHaveCount(2);
    await a.getByRole('button', { name: 'Start game', exact: true }).click();
    const rounds = mode === 'League' ? 2 : 1;
    await expect(a.locator('.game-fixtures li')).toHaveCount(rounds);
    for (let round = 0; round < rounds; round++) {
      await a.getByRole('button', { name: 'Next tournament match', exact: true }).click(); await win(a, { Avery: a, Blair: b });
    }
    await expect(a.locator('.game-champion')).toContainText(mode === 'League' ? 'share first place!' : 'is champion!');
    const personal = await a.evaluate(async () => (await (await fetch('/api/session')).json()).data.gameScores);
    const aWon = (await snapshot(a)).match.x.name === 'Avery';
    expect(personal).toMatchObject(mode === 'League' ? { played: 2, wins: 1, losses: 1, points: 3 } : { played: 1, wins: aWon ? 1 : 0, losses: aWon ? 0 : 1, points: aWon ? 3 : 0 });
    expect((await snapshot(a)).scores).toHaveLength(2);
    await a.getByRole('link', { name: 'Your scores', exact: true }).click();
    await expect(a.locator('.game-scores tbody tr')).toHaveCount(1);
    await expect(a.getByText(`${rounds} games · 0 forfeits. Saved across your rooms.`)).toBeVisible();
    await a.reload(); await expect(a.locator('.game-scores tbody tr')).toHaveCount(1);
  } finally { await ca.close(); await cb.close(); }
});
