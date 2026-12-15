# Just Us

A private multiplayer lounge for up to four people, with guest rooms, persistent account rooms, invitations, pixel avatars, accepted friends, one mutual special person, private labels, signed-in room chat and server-authoritative tic-tac-toe.

## Local development

Use Node.js 24.x and npm. From a fresh checkout:

```sh
npm ci
npm run dev
```

Open **http://localhost:3210**. The frontend, HTTP API, WebSockets and SQLite database run locally. Username/password accounts work without external accounts or services; Google authentication is disabled. Stop with Ctrl+C. Use separate browser contexts to simulate independent people.

Local development ignores deployment settings and environment files. Its dedicated database is `.runtime/isolated/development.sqlite`. To select another isolated dataset or port, use `JUST_US_LOCAL_DATABASE` (a simple name) or `JUST_US_LOCAL_PORT`. Existing isolated datasets persist across restarts. See [local development](docs/LOCAL_DEVELOPMENT.md) and [offline Linux development](docs/OFFLINE_DEVELOPMENT.md).

The Windows **Start Just Us.cmd** launcher uses the same isolated workflow. It never installs dependencies automatically.

## Functionality

- Four-person guest and account rooms, ownership, membership and visitor permissions.
- One-use room codes and invitation links, accepted friend invitations and saved room navigation.
- Username/password authentication, session controls, recovery keys, account export/deletion and profiles.
- Six source-generated avatar presets, a 24×24 pixel editor, illustrated rooms and owner-controlled themes.
- Friends, one mutual special person, editable category names and private pet names.
- Signed-in room chat, message moderation, reconnect handling and persistence.
- Tic-tac-toe single matches, knockout tournaments, points leagues, spectators and account-only stored scores.

Players choose their own seats in the shared game waiting room. The administrator selects the mode and starts play when everyone is ready. Leagues play both sides of each pairing; wins award three points, draws one, losses zero. Guests can play but do not receive stored scores. Browser-generated game sounds are optional.

## Verification

```sh
npm run check
npm run build
npm test
npm run test:e2e
npm run verify:local
```

Install matching Chromium separately with `npx playwright install chromium` (Linux may also need its system libraries). With an isolated server running, `npm run smoke:tic-tac-toe` checks guest and account matches. After building, `npm run start:local` serves the compiled application with the same isolation policy. [Testing](docs/TESTING.md) describes prerequisites and checks; [repository readiness](docs/REPOSITORY_READINESS.md) records actual results.

## Architecture and layout

React, TypeScript and Vite serve the browser interface. Express and Socket.IO provide the API and personalized real-time projections. Zod validates commands and state. Node.js SQLite supports local operation; PostgreSQL supports hosted persistence. The root npm workspace retains frontend, backend and shared packages.

- `apps/web`: browser application and source-generated artwork.
- `apps/server`: authentication, room authority, persistence and game orchestration.
- `packages/protocol`: shared wire contracts; `packages/avatar`: pixel art; `packages/games`: catalogue.
- `packages/game-core`: original foundation interface; the current server registry is `apps/server/src/games/registry.ts`.
- `scripts`: local launch, smoke, backup and explicit online/deployment tooling.
- `tests`: unit, integration and browser regressions.

See [architecture](docs/ARCHITECTURE.md), [known limitations](docs/KNOWN_LIMITATIONS.md), [game rules](docs/TIC_TAC_TOE.md) and [third-party notices](docs/THIRD_PARTY_NOTICES.md). Historical phase/design documents describe earlier states and are not current setup instructions.

## Hosted operation is explicit

Set `JUST_US_ONLINE_ORIGIN` to your own HTTPS website origin before using online preview or the Google setup helper. No shared deployment address is supplied. See [online preview configuration](docs/LOCAL_ONLINE_DATA.md).

`npm run dev:online` and **Start Just Us Online.cmd** preview the hosted API and affect live data. They require internet. `npm start` is the deployment entry point and consumes explicit deployment configuration; use `start:local` for an isolated build. `cloud`, Google setup and `hosted-*` scripts perform external operations and are outside local verification.

No deployment is performed by the maintenance checks. Consult [deployment documentation](docs/FREE_DEPLOYMENT.md) and [online preview](docs/LOCAL_ONLINE_DATA.md) before intentionally using hosted services.

## Licensing

The [source and test-data review](docs/SOURCE_REVIEW.md) documents retained synthetic credentials and source-package exclusions.

Original application source, documentation and source-generated artwork owned by the repository owner are licensed under the [MIT License](LICENSE). Third-party dependencies, branding and historical third-party reference images retain their respective rights and are not relicensed. See [third-party notices](docs/THIRD_PARTY_NOTICES.md) for details.
