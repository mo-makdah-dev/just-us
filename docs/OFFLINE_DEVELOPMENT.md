# Isolated Linux development

Use the existing SQLite mode. PostgreSQL and Redis are not needed to run it.
This guide does not configure production services or change the architecture.

## Provision before an offline session

- Node **24.x** and npm; Node 22 is insufficient for this project's engine range.
- A checkout with `package-lock.json` and access to the workspace's npm mirror
  during installation. Run `npm ci` with development and optional dependencies.
  Do not use `--omit=optional`: esbuild/Rollup, Supabase CLI and embedded
  PostgreSQL use platform packages. Do not copy Windows `node_modules` to Linux.
- The mirror must resolve or serve the lockfile's `registry.npmjs.org` tarball
  URLs. Configure the workspace registry according to its mirror instructions;
  merely having a mirror does not prove the locked tarballs are accessible.
  `npm ci --offline` works only with a fully populated matching npm cache.
- For browser tests only, matching Playwright Chromium and its Linux shared
  libraries must already be provisioned in the workspace image/cache. During a
  network-enabled image preparation step, the usual command is
  `npx playwright install --with-deps chromium`. That command downloads outside
  the npm mirror and is **not an offline-session setup command**. Without those
  files the browser suite is blocked; application/type/build/unit checks can
  still run. Use `PLAYWRIGHT_BROWSERS_PATH` if the workspace provides a cache.
- The PostgreSQL integration tests use the locked `embedded-postgres` native
  package, including `initdb`, not the workspace's existing database. On Linux
  run tests as an ordinary non-root user; PostgreSQL initdb refuses root. This
  suite needs executable native binaries and writable temporary storage, but no
  Docker, external database credentials or production database.

## Run locally

From the repository root in a clean disposable workspace:

```sh
npm ci
mkdir -p .runtime
env NODE_ENV=development HOST=127.0.0.1 PORT=3210 \
  APP_ORIGIN=http://localhost:3210 TRUST_PROXY=0 \
  DATABASE_URL= DATABASE_CA_FILE= SUPABASE_URL= SUPABASE_PUBLISHABLE_KEY= \
  SQLITE_PATH="$PWD/.runtime/isolated.sqlite" \
  npm run dev:isolated
```

Open **http://localhost:3210**. Use only synthetic accounts, nicknames, passwords
and chat. Separate browser profiles/private contexts simulate separate people.
Stop the server with Ctrl+C. `.runtime/` is ignored by Git. Choose a new SQLite
filename for a fresh disposable dataset; retain existing files if needed.

Explicit environment variables above override `.env` values loaded by Node.
Do not mount production secret files at `/etc/secrets/just-us.env`, copy a real
`.env`, or reuse an existing personal database in an isolated workspace.
Without `SQLITE_PATH`, Linux defaults to `~/.local/share/JustUs/rooms.sqlite`
(or `$LOCALAPPDATA/JustUs/rooms.sqlite` when that variable is set).

Username signup/login, profiles, rooms, chat and tic-tac-toe work locally.
Google remains unconfigured. Same-origin browser assets/API/socket traffic needs
only localhost. Browser sound is optional and safely fails without audio.
No GPU, Docker or native GUI toolkit is required. Keep the standard one-worker
test configuration for modest resource use; 4 CPU/16 GB has not been benchmarked.

For a browser-access proxy that requires a network bind, set `HOST=0.0.0.0` and
`APP_ORIGIN` to the exact externally visible origin, and allowlist access through
the workspace's own forwarding controls. Open that origin consistently so the
CSRF/socket origin checks agree. Development mode uses HTTP cookies; do not set
`NODE_ENV=production` for a local SQLite build because production requires
PostgreSQL and HTTPS.

## Verification commands

```sh
npm run check
npm run build
npm test
npm run test:e2e
```

There is no configured lint command. The build includes type checking. Vitest
runs unit and integration tests with temporary databases; Playwright launches a
separate isolated server on port 3211 with blank cloud settings. Set
`STATE_TOOL_COMPILED=1` for `npm test` after building to exercise compiled backup
tools, and `E2E_COMPILED=1` for the browser suite to test compiled assets.
Browser tests require the preprovisioned Chromium described above.

With the isolated development server running on port 3210:

```sh
npm run smoke:tic-tac-toe
```

This defaults to localhost, creates two synthetic guest connections, plays a
match and closes its temporary room. Its current final assertion expects guest
scoreboard rows, while current code stores account-only scores, so the readiness
run **fails** that assertion. The script is preserved; do not treat it as a
passing readiness gate. Do not pass a hosted URL for isolated work.

To serve built assets without Vite, reuse the same explicit local environment
from the run command above, replacing `npm run dev:isolated` with `npm start`
after `npm run build`. Keep `NODE_ENV=development` for this local SQLite run.

## Commands to keep outside isolated sessions

`npm run dev`, `dev:online`, `Start Just Us.cmd`, `cloud`, `Connect Just Us.cmd`,
Google setup scripts and `hosted-*` checks use external services. Hosted smoke
can redeploy the live application. Do not run them during isolated work.
The online GitHub workflow also runs npm audit and installs Chromium; those
steps need network access. An offline inability to query advisories is not a
clean vulnerability result.

See [the readiness audit](REPOSITORY_READINESS.md) for current validation results,
unresolved licensing/assets and code limitations.
