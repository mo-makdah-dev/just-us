# Just Us

A private little space for your people: up to four occupants, one-hour guest rooms, saved account rooms, single-use membership/visitor invitations and signed-in room chat. Pixel profiles, accepted friends and one mutual special person are included, alongside playable tic-tac-toe. See [Rooms v2](docs/ROOMS_V2_RELEASE.md) for the room rules.

**Live experiment:** https://just-us-c7ee609b.onrender.com — see [verified hosted release](docs/HOSTED_RELEASE.md). Create an online account there; local accounts remain separate.

## Try it locally

Node 24 LTS is required. Install the locked dependencies in a fresh checkout:

```sh
npm ci
npm run dev:isolated
```

Open **http://localhost:3210**. This runs the local backend and SQLite without
cloud accounts or credentials. For Linux, explicit local environment settings,
offline dependency/browser provisioning and verification commands, follow
[isolated development](docs/OFFLINE_DEVELOPMENT.md). See the
[repository readiness audit](docs/REPOSITORY_READINESS.md) for licensing,
compliance concerns and verified limitations.

### Online-data preview (requires internet)

The following command and the Windows launcher connect to the hosted service:

```powershell
npm run dev
```

Open **http://localhost:3210** and sign in with your online username/password. The local frontend uses the hosted API and live PostgreSQL data. Profile, room and other changes affect the online database immediately. Frontend edits refresh locally; backend changes still need deployment. Browser sessions are separate, so sign in once on localhost. Google sign-in uses the hosted site. See [local online-data mode](docs/LOCAL_ONLINE_DATA.md).

Alternatively double-click **Start Just Us.cmd**. It waits for the website to be ready, or reuses an existing healthy Just Us server. Keep the server terminal open; close it to stop the server. The launcher never installs dependencies automatically.

For isolated offline/backend development, run `npm run dev:isolated`. This separate mode needs no cloud account, database installation, Docker, domain, or credit card. Its local state is stored under `%LOCALAPPDATA%/JustUs/rooms.sqlite` on Windows, outside OneDrive. First startup copies the original temporary guest database there if it exists; the original is retained. Set `SQLITE_PATH` in `.env` to override this path. Node's built-in SQLite API currently emits an experimental warning; PostgreSQL is required in production.

## Included

- Mobile-first landing, nickname and six original pixel-avatar presets.
- Create/join via unpredictable invitation link or a 10-character code.
- Four-person rooms, visitor/member badges, live connection status and secure browser sessions.
- Refresh/reconnect recovery, five-minute seat grace, one-hour/five-empty-minute guest expiry and persistent account rooms.
- Creator invitation rotation, leave/close controls, ownership transfer after departure.
- Server authority, runtime validation, CSRF/origin checks, action limits, idempotent commands.
- Local SQLite and a PostgreSQL adapter, with no public database reads.
- Free username/password accounts, saved profiles, sign-out, and account deletion.
- Server-verified account access flags and guest-to-account room continuity.
- Optional server-side Google OAuth integration through Supabase (external configuration required).
- Guest/free-account comparison, contextual sign-in prompts, and an account page at `/account`.

The profile includes a 24×24 pixel-art editor, friends and one accepted special person, private pet names, and editable category names. Shared rooms have an illustrated interior and owner-controlled themes. Password changes and single-use recovery keys are available in account security. Tic-tac-toe is the first playable game, with single matches, knockout tournaments, points leagues and live spectators. Facebook, additional games, payments, and account-provider linking remain later work. Google stays disabled until configured; username accounts work immediately.

## Development commands

```powershell
npm run check
npm run build
npm test
npm run test:e2e
npm start
```

`npm start` serves the production frontend build locally. `npm run dev` serves local frontend source with the hosted API. `npm run dev:isolated` runs a separate local backend and SQLite database with Vite development middleware. Browser tests launch a separate test server on port 3211 and temporary isolated SQLite data. Integration tests use temporary ephemeral servers and in-memory databases. Neither test suite needs production credentials.

Source layout follows [PROJECT_PLAN.md](PROJECT_PLAN.md). Shared browser protocol types contain no canonical private state. The current game registry is `apps/server/src/games/registry.ts`; tic-tac-toe is registered there. See [adding a game](docs/ADDING_GAME.md). `packages/game-core` retains the older Phase 1 interface.

## External setup and deployment

Start with [automated CLI setup](docs/CLI_SETUP.md): double-click **Connect Just Us.cmd**, approve the three provider sign-ins, and confirm your Supabase organization is Free. The assistant can create the repository/database/service. Fenced PostgreSQL handover now supports updates to the same service; no manual replacement is needed. The manual walkthrough remains available as a fallback.

The app is deployed on Render Free with dedicated Supabase PostgreSQL. Live HTTPS, independent browser rooms, database privacy/persistence and a real redeploy have passed verification. See [the hosted release](docs/HOSTED_RELEASE.md). Actual iPhone/iPad and different-network testing remain necessary.

See [docs/ACCOUNT_SETUP.md](docs/ACCOUNT_SETUP.md) for Google OAuth setup and [docs/RELEASE_READINESS.md](docs/RELEASE_READINESS.md) for the current release's scope, checks, backup/restore commands, and external setup gates. Phase documents preserve historical implementation notes.

See [docs/PHASE_1.md](docs/PHASE_1.md) for scope and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for implementation tradeoffs.

## Tic-tac-toe

Open the in-room Games shelf and choose Tic-tac-toe. Guests and accounts can play for free. Everyone can raise a hand; the room owner chooses two players or a random pair. Tournament entrants are fixed when started. Points leagues play each pairing twice with swapped X/O: 3 for a win, 1 for a draw, 0 for a loss. Room scores stay with the room; signed-in personal totals appear under My account → My game scores.

See [the detailed rules and implementation plan](docs/TIC_TAC_TOE.md) for disconnects, forfeits, knockout draws, identity/privacy rules and scoreboard retention. To exercise an isolated local match through two real Socket.IO sessions, run `npm run smoke:tic-tac-toe`; it removes its temporary room afterward.
