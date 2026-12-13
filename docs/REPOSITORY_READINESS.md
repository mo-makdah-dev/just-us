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

### Additional verified tooling limitations

`recordGameScore` in `apps/server/src/games/scores.ts` deliberately ignores
non-account identities. Guests can play, but do not receive stored scoreboard
rows. The existing `smoke:tic-tac-toe` script still demands two guest scoreboard
rows and therefore fails its result assertion under the current policy. This
is a stale tooling expectation, not evidence that a guest match cannot finish.
Some existing browser tests likewise target superseded controls such as the
"My account" button and old "Play mode" selector.

## Verification and final changes

The initial audit was committed before cleanup as `5e08e8e`. No application
source, test, direct dependency range or license has been changed.

| Change | Reason |
| --- | --- |
| `README.md`, `docs/SETUP.md` | Correct fresh-checkout setup and distinguish local SQLite from production-backed preview; correct game registration description |
| `docs/OFFLINE_DEVELOPMENT.md` | Explicit Linux environment, mirrored package/browser prerequisites, test commands and local-only operation |
| `.env.example` | Explain Linux paths and isolated versus hosted commands; keep all service credentials blank |
| `.gitignore` | Exclude local exports, database variants, credential files and TypeScript cache |
| `docs/RELEASE_READINESS.md` | Correct restore's actual deletion of saved rooms |
| `package-lock.json` | Five compatible transitive updates to resolve advisory findings, preserving direct dependencies |
| This report | Initial audit, evidence, verification and remaining concerns |

No tracked `dist`, `node_modules`, runtime databases or test reports needed
removal. Historical screenshots are referenced evidence and were retained.
There was no verified-unused obsolete source file to remove.

The locked dependency updates are `body-parser` 2.3.0 → 2.4.0, `engine.io`
6.6.11 → 6.6.13, `engine.io-client` 6.6.7 → 6.6.9, `socket.io-adapter`
2.5.8 → 2.5.9 and `ws` 8.21.3 → 8.23.2. The initial online `npm audit`
reported five high-severity affected packages; after the compatible updates it
reported **zero vulnerabilities** on the audit date. No exploit tooling or
proof-of-concept code was added. Advisory coverage is not a security guarantee.

The installed `xmlhttprequest-ssl` 2.1.2 `LICENSE` supplies the MIT permission
notice missing from its lockfile metadata. The 244 platform-inclusive lockfile
entries declare: 226 MIT, 5 Apache-2.0, 7 ISC, 2 BSD-3-Clause, 2 MPL-2.0,
1 0BSD and that one missing declaration. Native distribution component notices
and the third-party reference PNG permissions remain outside this metadata check.

The history scan inspected 667 reachable Git objects, including all 382 file
blobs, across the fetched baseline history. It checked provider token patterns,
private-key headers, credential-bearing PostgreSQL URLs, JWTs and email patterns,
without printing matched values. Four matches in blob
`2d94cbdbf27b37f0e85ce99d32a7997596134640`, `tests/unit/cloud.test.ts` lines
13/16/19, are synthetic test URLs; inspection confirmed they are not real
credentials. An expanded pass additionally checked Google/Render/Supabase key
formats and literal credential assignments: its 64 candidates were confined to
synthetic test fixtures, including historical versions. No real credential was
identified by these scans. Binary image
contents were excluded from text pattern matching. No history was rewritten;
unreachable server-side objects, GitHub secrets and production stores were not
available for inspection.

| Check | Result |
| --- | --- |
| Locked dependency installation | `npm ci --no-audit --no-fund` passed (244 packages); the initial restricted-network attempt failed inside npm |
| Type checking | `npm run check` passed before and after dependency changes |
| Build | `npm run build` passed before and after dependency changes |
| Unit/integration | Final `STATE_TOOL_COMPILED=1 npm test`: **20 files, 146 tests passed**; includes real embedded PostgreSQL tests |
| Initial sandbox suite | All 146 assertions passed, but PostgreSQL `afterAll` shutdown timed out and made the suite fail; normal local process permissions resolved this |
| Browser prerequisite | Initial run failed all 27 tests because Chromium was absent; installed matching Playwright Chromium in the parent workspace, outside Git |
| Browser suite with Chromium | `E2E_COMPILED=1 npm run test:e2e`: **18 passed, 9 failed** in 11.4 minutes; failures retained, detailed below |
| Isolated development runtime | `npm run dev:isolated` started with blank cloud settings and a fresh `.runtime` SQLite database; `/health` and `/ready` passed |
| Browser local-only smoke | Chromium rendered a guest room and tic-tac-toe waiting screen; 39 local HTTP requests and 2 local WebSockets, **0 external requests**, with non-local browser traffic blocked |
| Existing game smoke | `npm run smoke:tic-tac-toe` failed its guest-score result assertion; temporary smoke room was removed in `finally`; script preserved |
| Lint | No lint script/configured lint command exists |
| Native Linux installation/type/build | Passed on Ubuntu x64 using portable Node 24.11.0 and a fresh `npm ci` from the committed source/lockfile; no system packages/users changed |
| Native Linux tests | **20 files passed; 145 tests passed, 1 skipped** (the existing Windows-only DPAPI test) |
| Linux without internet | The same 145 tests passed in a separate network namespace with only loopback and no external routes; local SQLite + Vite development runtime also passed readiness and served the frontend |
| Linux built runtime | Compiled server passed SQLite readiness and served built frontend assets with blank cloud settings |

Local network attempts from the Windows sandbox also failed to reach the
disposable server. Running it and the checks with normal local process/network
permissions resolved connectivity. A browser retry initially encountered a
leftover test server on port 3211; only the identified server from this task was
stopped before retrying. These are verification-environment failures, distinct
from the retained stale test assertions.

Offline **application runtime** is verified on Linux as well as locally on
Windows. Linux verification used a disposable non-root `nobody` process and
portable Node whose archive hash matched the official release checksum. Normal
and disconnected-network test runs included real embedded PostgreSQL. No
production accounts, APIs or data were used. Exact target mirror coverage,
Linux browser libraries and the 4 CPU/16 GB resource budget remain unverified
in the future target workspace. Dependency
and browser provisioning and npm advisory queries intentionally used internet.

Remaining distribution/compliance decisions: choose an explicit repository
license if desired; clear third-party reference image rights; independently
confirm artwork ownership and screenshot data provenance. No prohibited
application functionality was identified; this is a bounded review, not an
eligibility determination by a future project operator.

### Browser failures retained

| Test location | Observed failure |
| --- | --- |
| `tests/e2e/accounts.spec.ts:4` | Waits for obsolete "My account" button |
| `tests/e2e/non-game-audit.spec.ts:11` | 120-second timeout; teardown reports closed context; complete root cause not isolated |
| `tests/e2e/people-studio.spec.ts:17` | Waits for obsolete "My account" button |
| `tests/e2e/room-design.spec.ts:5` | Expects "Colour Hue" preview; current game catalogue contains only tic-tac-toe |
| `tests/e2e/rooms-v2.spec.ts:13` | 120-second timeout; teardown reports closed context; complete root cause not isolated |
| `tests/e2e/rooms.spec.ts:20` | After owner deletes a room, another browser does not show the expected "Different places" heading; final-state mismatch remains unresolved |
| `tests/e2e/rooms.spec.ts:71` | Expects nickname field directly after opening an invitation; current flow first offers guest/sign-in choice |
| `tests/e2e/tic-tac-toe.spec.ts:23` | Same outdated invitation-entry expectation |
| `tests/e2e/tic-tac-toe.spec.ts:57` | Expects old "Play mode" selector; current waiting screen uses mode radio controls |

The current `visual-game.spec.ts` waiting-room, readiness, modes, multiplayer
play and audio-preference test passed. Other passing checks include responsive
surfaces, invitation entry, profile editing, room naming, room links, game
permissions, password editing, route guards and targeted accessibility checks.
Passing focused checks do not resolve the nine full-suite failures. No test was
changed, skipped or weakened for preparation. Browser traces, screenshots and
error contexts remain under ignored `test-results/` in the local checkout.

### Review branch and commits

Review: https://github.com/mo-makdah-dev/just-us/tree/chore/repository-readiness

- `5e08e8e`: initial audit before cleanup.
- `2610dc6`: compatible transitive dependency advisory fixes.
- The final documentation/hygiene commit on this branch contains the remaining
  files in the change inventory above; use `git log master..chore/repository-readiness`
  for its full hash. Original `master` history is preserved as an ancestor.
