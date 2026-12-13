# Repository readiness audit

Audit date: 2026-12-13. Baseline: `a3c40de3429b4f209171cb082f74a1accc00bf65`
on `master`. Preparation branch: `chore/repository-readiness`.
This document records the initial findings before cleanup. Verification results
and the final change inventory are recorded below as work completes.

## Current application and structure — verified from source

- Private rooms for up to four people, guest expiry, persistent account rooms,
  membership and visitor invitations, owner controls and signed-in room chat.
- Username/password accounts, recovery keys, password changes, session revocation,
  account export/deletion; optional Google OAuth through Supabase.
- Pixel-avatar presets and drawing editor, friends, one accepted special person,
  private labels, room themes and responsive browser screens.
- Server-authoritative tic-tac-toe with single matches, knockout and league modes,
  waiting rooms, readiness, spectators and room/account scores. Additional games
  are not implemented. Some historical documents still say there are no games.

| Location | Responsibility |
| --- | --- |
| `apps/server/src` | Express 5 HTTP API, Socket.IO 4, account/room orchestration, storage and OAuth |
| `apps/server/src/games` | Registered game modules, sessions, scores and tic-tac-toe rules |
| `apps/web` | React 19 browser application, CSS, Vite 7 build/development middleware |
| `packages/protocol` | Shared types, validation constants and wire protocol |
| `packages/avatar`, `packages/games` | Pixel rendering and game catalogue |
| `packages/game-core` | Older Phase 1 interface; current registration lives in server games |
| `scripts` | Online preview, provider provisioning, hosted checks, backup/restore, local game smoke |
| `tests` | Vitest unit/integration tests and Playwright Chromium browser tests |
| `docs` | Product plans, historical release evidence, setup, design screenshots |
| Root configuration | npm lockfile, strict TypeScript, GitHub CI, optional Docker/Render setup |

Node 24 (`>=24 <25`) is required for built-in `node:sqlite`. TypeScript 5,
Zod 4, npm and `tsx` complete the development stack. SQLite is the local default;
PostgreSQL uses `pg` in hosted mode. Redis is unused. Express serves the built
frontend; isolated development attaches Vite to the same local HTTP server.

## External dependencies and isolation — initial findings

`npm run dev` and `dev:online` run `scripts/live-preview.ts`, which hardcodes a
Render production origin and proxies API/socket traffic to it. This is **not**
an isolated development command. The Windows launcher uses that same preview.

`npm run dev:isolated` runs `apps/server/src/index.ts --dev` with local SQLite
unless `DATABASE_URL` is supplied. Google is unconfigured unless both Supabase
variables are set. The browser uses same-origin requests and code/CSS artwork;
no remote font, image or game API is needed for normal local operation.
The server reads `.env`, inherited environment variables and, if present,
`/etc/secrets/just-us.env`. A clean checkout alone does not override inherited
production settings. Use a disposable environment and explicit local variables.

Hosted deployment requires PostgreSQL with verified TLS, and optional Supabase
Auth/Google accounts. Provisioning and hosted smoke scripts require network,
provider credentials and CLIs; `scripts/hosted-smoke.ts` can perform a redeploy.
`scripts/cloud.ts` credential protection uses Windows DPAPI and is not Linux
compatible. None of these scripts belongs in the isolated setup path.

The PostgreSQL integration suite starts an embedded PostgreSQL distribution in
a temporary directory. Its platform binary must be installed ahead of time
through the npm mirror. Playwright needs a matching Chromium browser and OS
libraries provisioned before offline sessions; these do not come from `npm ci`.
The existing GitHub workflow downloads a browser and queries npm audit, so the
workflow itself is an online check. No standalone lint command is configured.

No Docker, GPU or native GUI toolkit is needed by the application. Browser audio
in `useMoveSound.ts` is optional synthesized Web Audio, with guarded failures;
gameplay does not require an audio device. Resource suitability for 4 CPUs/16 GB
is an expectation from this small single-process design, not a benchmark.

## Content, secrets and data review

Source/dependency inventory and prohibited-topic searches found no implemented
AI/ML, offensive security tooling, biological/drug/lab research, disease models,
toxic chemical/poison work, realistic explosive/demolition simulation, rocket,
missile or nuclear functionality. The two AI mentions in `PROJECT_PLAN.md`
explicitly reject AI judging/character services; they are not implementations.
Authentication/privacy regression tests exercise this application's own normal
access rules; they are not a security-research product.

No tracked runtime database, `.env` with secrets, private key, production export
or user-data fixture was found in the current tracked file inventory. Tests use
synthetic names/accounts/messages and temporary databases. Hosted URLs, project
identifiers and dashboard links are present in historical deployment documents;
these are configuration metadata, not authentication credentials. Git authorship
is personal metadata retained with the requested history. A pattern-based
reachable-history scan is being run; it cannot prove absence of every secret.
Visual screenshot provenance remains a review limitation, described below.

## Licensing and assets — unresolved, no license added

There is no root license or package license declaration. A private package is not
an open-source license. The owner may explicitly choose MIT (simple permissive),
Apache-2.0 (permissive with express patent terms), BSD-3-Clause (permissive with
non-endorsement), or retain the present unlicensed status. Confirm rights in all
contributions/assets before choosing. No license change is authorized here.

Application avatars, room art, covers and favicon are constructed in source;
sound is synthesized. Their construction is verified, but authorship/ownership
cannot be independently proven by inspecting code. No externally downloaded
game asset bundle is tracked.

Five PNGs under `docs/design-references` reproduce Linear, Discord, Gather,
Paired and Headspace sites. `MODERN_UI_REDESIGN.md` attributes their source URLs
and says they are references, not reusable assets. No redistribution permission
is recorded. They are not used by the application; avoid treating them as
permissively licensed. Historical documentation refers to them, so they are not
being silently deleted as unused files. Owner clearance or explicit removal is
a remaining distribution concern. `docs/redesign-preview` contains generated
app screenshots used as historical evidence, not application build artifacts.
Sampled People screenshot shows the synthetic name Alex; not every pixel has
been certified free of personal data.

The lockfile mostly declares MIT, Apache-2.0, ISC, BSD-3-Clause and 0BSD. Dev-only
axe packages declare MPL-2.0 (file-level copyleft obligations, not automatically
an incompatibility). `xmlhttprequest-ssl` lacks a lockfile license declaration;
installed notices must be checked. Embedded PostgreSQL and browser distributions
also contain component notices beyond the wrapper package license. No definitive
license-compatibility certification is claimed while the project is unlicensed.

## Existing limitations — observations, not work proposals

- `Rooms` serializes mutations through one queue, clones the whole state and
  persists aggregate JSON/JSONB in one row. One active server owns storage;
  active-active horizontal scaling is unsupported.
- SQLite holds an exclusive connection. PostgreSQL bootstrap creates tables and
  changes privileges, requiring a privileged database role rather than a separate
  least-privileged migration/runtime arrangement.
- Rate limits are in memory; restart resets them. Socket.IO uses WebSocket only.
- Chat is limited to 200 messages per room and filtered at 30 days during cleanup.
  This is not indefinite message archival.
- `scripts/state-tool.ts` restore clears **all** rooms as well as sessions and
  invitations. Existing release wording mentions only ephemeral rooms; saved
  rooms are also cleared. The backup integration test currently checks account
  recovery and session removal, not saved-room preservation.
- Username recovery uses a private key, not email. Account-provider linking,
  additional games and payments are absent. The Phase 1 game-core catalogue is
  empty even though the current server registry includes tic-tac-toe.
- Historical plans/releases contain superseded lifecycle/setup assertions.
  Current code and the dedicated offline guide take precedence.

These behaviors are left intact. No new games, UI redesign, architectural
refactoring, performance work or manufactured defects are part of preparation.

## Verification and final changes

Pending at initial audit: dependency installation, type/build/tests, local runtime,
reachable-history scan and installed license notices. This host is Windows;
Linux compatibility must be distinguished from native Linux execution evidence.
