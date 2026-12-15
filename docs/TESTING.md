# Testing

Use Node.js 24.x and `npm ci`. Browser provisioning is separate: run `npx playwright install chromium`; on Linux provision system libraries during image preparation with `npx playwright install --with-deps chromium`. Offline execution needs these artifacts preinstalled.

## Commands

```sh
npm run check
npm run build
STATE_TOOL_COMPILED=1 npm test
E2E_COMPILED=1 npm run test:e2e
npm run verify:local
```

In PowerShell, set flags with `$env:STATE_TOOL_COMPILED='1'` and `$env:E2E_COMPILED='1'` before the matching command. Unset flags to exercise source tools and Vite browser serving. `npm run build` includes TypeScript validation. There is no configured lint command.

Vitest covers room lifecycle, ownership and permissions, accounts, private relationships, transport/origin guards, game rules, single/tournament/league scoring, reconnect recovery, SQLite restart and backup behavior, and real temporary embedded PostgreSQL. It runs one worker. Handshake-budget regressions exercise the 61st connection and verify that production ignores a supplied test quota. The Windows-only DPAPI credential-store test is intentionally skipped on Linux by its existing platform guard.

Playwright uses Chromium, one worker, port 3211 and a unique isolated SQLite dataset. Synthetic browser clients share one loopback IP, so NODE_ENV=test supplies explicit HTTP/authentication/handshake budgets; production retains its normal limits. It covers independent browser contexts, authentication, profiles/pixels, social invitations/private labels, four seats, chat, moderation, room navigation, reconnects, spectator play, rematches/forfeits, leagues, knockout tournaments, responsive layouts and targeted accessibility audits. Google callback tests use synthetic routing; no external provider login is performed.

`npm run verify:local` creates disposable workspaces with conflicting synthetic production environment variables and an environment file. It checks both source and compiled startup, disabled external authentication, SQLite selection, a protected synthetic database sentinel, local signup/login, saved-room persistence after restart and browser HTTP/WebSocket requests. Nonlocal browser requests are aborted and fail the assertion. It also runs the guest/account smoke in each mode.

With `npm run dev` active, run `npm run smoke:tic-tac-toe` in a second terminal. The script accepts only loopback HTTP origins, plays guest and account matches through independent Socket.IO sessions, validates the account-only stored-score policy, and removes its synthetic rooms/accounts. To use another local port, pass `npm run smoke:tic-tac-toe -- http://localhost:3220`.

Use fresh synthetic datasets only. Do not run `hosted-*` scripts as local tests; some explicitly redeploy and access live data. Verification logs and browser traces remain ignored under `test-results`. Actual results, initial failures and remaining limits are recorded in [repository readiness](REPOSITORY_READINESS.md).
