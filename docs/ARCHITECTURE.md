# Architecture

## Browser and transport

React and TypeScript implement landing, dashboard, account, People, avatar editor, room, chat and game surfaces. Vite is development middleware; production serves built assets through Express. Navigation uses real routes. The game library contains playable tic-tac-toe; historical plans may describe unimplemented games.

Express exposes same-origin HTTP endpoints. Socket.IO uses WebSocket transport only and delivers personalized projections. No raw packet recovery cache is enabled: reconnections authenticate again and receive newly authorized state. The browser never supplies identity as authority.

Opaque HttpOnly session cookies map to hashed server sessions. CSRF secrets, exact origin checks, runtime Zod validation, per-session limits and server-side membership checks guard mutations. Production uses secure cookies, HTTPS and PostgreSQL. Local isolated commands bind loopback, disable external authentication and use dedicated SQLite storage.

## State and persistence

`Rooms` serializes mutations through one queue, clones state for rollback, persists before acknowledgement and broadcasts authorized views. SQLite and PostgreSQL both save a versioned aggregate snapshot. SQLite uses exclusive locking and transactions. PostgreSQL uses private JSONB state, process ownership tokens, heartbeat fencing and coordinated handover. Unknown or invalid state fails startup instead of resetting data silently.

One active process owns a dataset. This supports local operation and a retiring hosted process during handover; it does not support active-active scaling. PostgreSQL integration tests launch disposable embedded PostgreSQL locally and exercise fencing and role denial. No production database is needed for testing.

## Accounts, rooms and privacy

Accounts use username/password authentication and one-use recovery keys. Optional Google OAuth is configured only for explicit hosted operation. Profiles store avatar presets or 24×24 pixel designs. Accepted relationships and private labels are projected per viewer.

Rooms hold up to four occupants. Account rooms and memberships persist; guest rooms expire after one hour or five empty minutes. Disconnected seats have a five-minute grace period. Visitor and membership codes are single-use; invitation links place secrets in fragments and remove them before navigation. Knowing a nickname confers no recovery authority. Signed-in members can use room chat; guest views omit messages. Chat retains up to 200 messages per room and cleanup filters messages older than 30 days.

## Games

`apps/server/src/games/registry.ts` registers game modules; `sessions.ts` controls shared waiting rooms, self-selected seats, readiness, mode selection and spectators. Tic-tac-toe rules validate moves, turns, results, forfeits and competition fixtures on the server. Single matches, knockout and league modes use the same score policy. Only account identities receive stored room/personal totals; guests can play and spectate. Browser Web Audio is synthesized and optional.

## Operations

`npm run dev` starts frontend and backend through `scripts/isolated.ts`; `start:local` uses its compiled counterpart. The launcher discards inherited database/provider/Vite settings and ignores environment files, fixing loopback origin, SQLite path and proxy policy. Only explicit local dataset/port options are accepted. `npm start` remains the configured deployment entry point. Backup restore intentionally clears rooms, sessions and invitations while retaining recoverable accounts; read [known limitations](KNOWN_LIMITATIONS.md) before using it.
