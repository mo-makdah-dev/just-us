# Offline Linux development

## Provisioning requires package access

Use Node.js 24.x, npm and a fresh source checkout. Install with `npm ci` while an npm mirror or populated cache is available. The mirror must serve the exact locked package tarballs, including optional Linux-native Rollup, esbuild and embedded PostgreSQL packages. Do not copy Windows node_modules to Linux. `npm ci --offline` requires a complete matching npm cache.

Browser tests require the matching Playwright Chromium distribution and Linux shared libraries. During image provisioning, run `npx playwright install --with-deps chromium`, or use a preprovisioned PLAYWRIGHT_BROWSERS_PATH. Browser downloads are separate from npm mirrors. Installation, browser provisioning and online advisory queries are not offline runtime operations.

## Runtime without external services

```sh
npm run dev
# open http://localhost:3210
```

The isolated entry point ignores production configuration, binds loopback and uses `.runtime/isolated/development.sqlite`. No internet, external API/account, hosted authentication, production database, Docker, GPU or audio device is required. Username accounts, rooms, chat and tic-tac-toe run locally. System fonts and source-generated artwork need no remote requests; optional synthesized sound safely fails without an audio device.

Use `JUST_US_LOCAL_DATABASE=demo npm run dev` for a separate synthetic dataset. See [local development](LOCAL_DEVELOPMENT.md) for options. Do not invoke explicit online/deployment scripts in an isolated environment.

## Verification

```sh
npm run check
npm run build
STATE_TOOL_COMPILED=1 npm test
E2E_COMPILED=1 npm run test:e2e
npm run verify:local
```

Vitest uses disposable databases, including native embedded PostgreSQL. Run as a non-root user because PostgreSQL initdb refuses root. No external database credentials are required. Playwright uses one worker and an independent SQLite dataset. Run `npm run smoke:tic-tac-toe` while an isolated local server is active to verify independent Socket.IO matches.

Where supported, run in a Linux network namespace with only loopback enabled after provisioning. Browser request monitoring complements network isolation; it is not a substitute for provisioning prerequisites. The one-worker browser configuration and Vitest's one-worker cap suit a four-core environment. Actual verification conditions and resource measurements are recorded in [repository readiness](REPOSITORY_READINESS.md).
