import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, cpSync, symlinkSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = resolve('.');
const development = process.argv.includes('--dev');
const temporary = mkdtempSync(join(tmpdir(), 'just-us-verification-'));
const listener = createServer(); listener.listen(0, '127.0.0.1'); await once(listener, 'listening');
const port = listener.address().port; await new Promise(resolve => listener.close(resolve));
const origin = `http://localhost:${port}`;
const sentinel = join(temporary, 'personal.sqlite');
writeFileSync(sentinel, 'untouched synthetic sentinel');
writeFileSync(join(temporary, '.env'), 'DATABASE_URL=postgres://synthetic:synthetic@invalid.example/private\nAPP_ORIGIN=https://invalid.example\nSUPABASE_URL=https://invalid.example\n');
mkdirSync(join(temporary, 'dist'), { recursive: true }); cpSync(join(root, 'dist/web'), join(temporary, 'dist/web'), { recursive: true });
if (development) {
  cpSync(join(root, 'package.json'), join(temporary, 'package.json'));
  cpSync(join(root, 'tsconfig.json'), join(temporary, 'tsconfig.json'));
  cpSync(join(root, 'apps/web'), join(temporary, 'apps/web'), { recursive: true });
  cpSync(join(root, 'packages'), join(temporary, 'packages'), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(temporary, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  writeFileSync(join(temporary, 'apps/web/.env.local'), 'VITE_LOCAL_ONLINE_DATA=true\n');
}
const env = { ...process.env, NODE_ENV: 'production', DATABASE_URL: 'postgres://synthetic:synthetic@invalid.example/private', DATABASE_CA_FILE: '/invalid', SQLITE_PATH: sentinel, SUPABASE_URL: 'https://invalid.example', SUPABASE_PUBLISHABLE_KEY: 'synthetic-invalid', HOST: '0.0.0.0', PORT: '1', APP_ORIGIN: 'https://invalid.example', TRUST_PROXY: '1', VITE_LOCAL_ONLINE_DATA: 'true', JUST_US_LOCAL_PORT: String(port), JUST_US_LOCAL_DATABASE: 'verification', JUST_US_TEST_MODE: '1' };
let server, browser;
async function start() {
  const args = development ? ['--import', pathToFileURL(join(root, 'node_modules/tsx/dist/loader.mjs')).href, join(root, 'scripts/isolated.ts')] : [join(root, 'dist/server/scripts/isolated.js'), '--compiled'];
  server = spawn(process.execPath, args, { cwd: temporary, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  let log = ''; server.stdout.on('data', d => { log += d; }); server.stderr.on('data', d => { log += d; });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw Error('Isolated server exited before readiness: ' + log);
    try { const health = await (await fetch(origin + '/health')).json(); if (health.mode === 'isolated') return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw Error('Isolated startup timed out.');
}
async function stop() { if (server && server.exitCode === null) { const ended = once(server, 'exit'); server.kill('SIGTERM'); await ended; } }
let cookie = '', view;
async function request(path, body) {
  const response = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { Cookie: cookie, Origin: origin, ...(body ? { 'Content-Type': 'application/json', 'X-CSRF-Token': view.csrf } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  cookie = response.headers.get('set-cookie')?.split(';')[0] || cookie;
  const wire = await response.json(); assert.equal(wire.ok, true, `Local request failed: ${path}`); return wire.data;
}
try {
  await start(); assert.equal((await (await fetch(origin + '/ready')).json()).storage, 'sqlite');
  view = await request('/api/session'); assert.equal(view.auth.google, false);
  view = await request('/api/auth/signup', { username: 'synthetic_local', password: 'synthetic local password', nickname: 'Local player', avatar: 'moss' });
  const room = await request('/api/rooms', { commandId: crypto.randomUUID(), nickname: 'Local player', avatar: 'moss', name: 'Synthetic persistent room' });
  assert.equal(room.room.saved, true);
  browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
  const context = await browser.newContext(); const external = [], requests = [], sockets = [];
  await context.route('**/*', route => { const url = route.request().url(); requests.push(url); if (new URL(url).origin !== origin) { external.push(url); return route.abort(); } return route.continue(); });
  const page = await context.newPage(); page.on('websocket', socket => { sockets.push(socket.url()); if (!socket.url().startsWith(`ws://localhost:${port}/`)) external.push(socket.url()); });
  page.on('pageerror', error => console.error('Local browser error:', error.message));
  page.on('console', message => { if (message.type() === 'error') console.error('Local browser console:', message.text()); });
  page.on('response', response => { if (response.status() >= 400) console.error('Local HTTP failure:', response.status(), new URL(response.url()).pathname); });
  await page.goto(origin);
  try { await page.getByRole('button', { name: 'Create a room', exact: true }).waitFor(); }
  catch (error) { console.error('Local page:', (await page.locator('body').innerText()).slice(0, 3000)); console.error('Request paths:', requests.map(url => new URL(url).pathname)); throw error; }
  await page.getByRole('button', { name: 'Create a room', exact: true }).click();
  await page.getByLabel('What should we call you?').fill('Synthetic guest'); await page.getByRole('button', { name: 'Create our little room' }).click();
  await page.getByText('Room connected', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Open game library', exact: true }).click(); await page.getByRole('button', { name: 'Play Tic-tac-toe', exact: true }).click();
  await page.getByRole('group', { name: 'How are we playing?' }).waitFor();
  assert.deepEqual(external, []); assert(requests.length > 0); assert(sockets.length > 0);
  await browser.close(); browser = undefined;
  const smoke = spawn(process.execPath, ['--import', 'tsx', 'scripts/smoke-tic-tac-toe.ts', origin], { cwd: root, stdio: 'inherit', windowsHide: true });
  assert.equal((await once(smoke, 'exit'))[0], 0, 'Guest/account smoke failed');
  await stop(); await start();
  cookie = ''; view = await request('/api/session');
  view = await request('/api/auth/login', { username: 'synthetic_local', password: 'synthetic local password' });
  assert.equal(view.account.nickname, 'Local player');
  const directory = await request('/api/saved-rooms'); assert(directory.rooms.some(r => r.name === 'Synthetic persistent room'));
  assert.equal(readFileSync(sentinel, 'utf8'), 'untouched synthetic sentinel');
  console.log(`${development ? 'Development' : 'Compiled'} local verification passed: inherited/environment-file configuration ignored; SQLite and local login; restart persistence; ${requests.length} loopback HTTP requests, ${sockets.length} loopback WebSockets, zero external browser requests; guest/account smoke passed.`);
} finally { await browser?.close(); await stop(); rmSync(temporary, { recursive: true, force: true }); }
