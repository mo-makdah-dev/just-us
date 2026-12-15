# Local development

Install Node.js 24.x and locked dependencies with `npm ci`, then run `npm run dev`. Open http://localhost:3210. No environment file, external account, PostgreSQL service or Docker is required. `dev:isolated` is an alias. On Windows, Start Just Us.cmd launches this same mode.

Storage is fixed beneath `.runtime/isolated`. The default dataset is `development.sqlite`; it persists until explicitly removed. Use only synthetic data. A different simple dataset name creates independent storage; inherited SQLITE_PATH, DATABASE_URL, APP_ORIGIN, HOST, PORT, NODE_ENV, TRUST_PROXY and provider settings cannot select production services or personal databases. Environment files and the hosted secret file are ignored. Vite environment loading is disabled in isolated development.

POSIX example:

```sh
JUST_US_LOCAL_DATABASE=demo JUST_US_LOCAL_PORT=3220 npm run dev
```

PowerShell example:

```powershell
$env:JUST_US_LOCAL_DATABASE='demo'
$env:JUST_US_LOCAL_PORT='3220'
npm run dev
```

Use the matching localhost port consistently. Username/password registration and login work locally. Separate private browser contexts have independent cookies and can join the same local room. Guest rooms, account rooms, chat, avatars, relationships and games retain their existing permissions. Google is disabled locally.

After `npm run build`, run `npm run start:local` for the compiled application. `npm start` is the deployment entry point and honors deployment configuration; it is not the isolated entry point. `dev:online` and Start Just Us Online.cmd intentionally access hosted data. Do not use them for local verification.

To start with empty local state, set `JUST_US_LOCAL_DATABASE` to a new dataset name. Storage stays beneath `.runtime/isolated`, and startup rejects symbolic links for storage directories and database files.
