import { resolve, join } from 'node:path';
import { mkdirSync, lstatSync } from 'node:fs';

// Only these explicitly local options are accepted. Inherited deployment settings
// and environment files must never select this process's services or database.
const port = Number(process.env.JUST_US_LOCAL_PORT || 3210);
const database = process.env.JUST_US_LOCAL_DATABASE || 'development';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('JUST_US_LOCAL_PORT must be between 1 and 65535.');
if (!/^[a-zA-Z0-9_-]{1,80}$/.test(database)) throw new Error('JUST_US_LOCAL_DATABASE must be a simple local dataset name.');
const runtime = resolve('.runtime');
const directory = join(runtime, 'isolated');
for (const path of [runtime, directory]) {
  mkdirSync(path, { recursive: true });
  if (lstatSync(path).isSymbolicLink()) throw new Error('Isolated storage directories must not be symbolic links.');
}
const path = join(directory, `${database}.sqlite`);
try { if (lstatSync(path).isSymbolicLink()) throw new Error('Isolated databases must not be symbolic links.'); }
catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
for (const name of Object.keys(process.env)) {
  if (name.startsWith('VITE_') || name.startsWith('SUPABASE_') || name.startsWith('DATABASE_')) delete process.env[name];
}
Object.assign(process.env, {
  JUST_US_ISOLATED: '1', NODE_ENV: process.env.JUST_US_TEST_MODE === '1' ? 'test' : 'development',
  PORT: String(port), HOST: '127.0.0.1', APP_ORIGIN: `http://localhost:${port}`,
  TRUST_PROXY: '0', SQLITE_PATH: path,
});
if (!process.argv.includes('--compiled') && !process.argv.includes('--dev')) process.argv.push('--dev');
console.log('Isolated development: local SQLite; external authentication disabled.');
await import('../apps/server/src/index.js');
