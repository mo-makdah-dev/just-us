# Source and test-data review

Reviewed December 15, 2026, for the current source tree and portable source archive.

## Included test data

The literal passwords, usernames, provider-subject examples and database URLs in `tests/` are synthetic fixtures. They test authentication, recovery, password encoding and redaction with isolated in-memory, temporary SQLite or disposable PostgreSQL state. They are not credentials for real people, provider accounts or deployments. Provider tokens used in mocks are deliberately invalid.

`scripts/verify-local.mjs` uses a deliberately invalid database setting, invalid provider settings and a synthetic local account to check isolation. `scripts/smoke-tic-tac-toe.ts` creates synthetic smoke-test accounts. Run smoke tests against an isolated local server; an explicitly supplied hosted address performs operations on that server. These fixture values are retained and disclosed here because the tests need predictable inputs.

The 38 historical application screenshots in `docs/redesign-preview` show synthetic Alex/Jamie profiles and a timestamped test username created by the responsive browser fixture. Their source hashes match the visually reviewed baseline. No real contact details, personal photographs, visible passwords or embedded text/EXIF metadata were found. These images describe earlier UI states.

## Source-package boundaries

Only the committed application source is packaged with `git archive`. The package excludes Git history, installed dependencies, compiled output, databases, backups, logs, browser traces and test-run output. `.env.example` has blank deployment credentials; actual environment and credential files are excluded.

No `AGENTS.md`, `SKILL.md`, agent skill directories or agent workflow files are included in the current source. Git ignore rules, archive attributes and Docker exclusions guard against accidentally packaging local agent configuration. `.github/workflows/verify.yml` is the application's ordinary build/test CI workflow.

Real deployment addresses and resource identifiers in historical setup notes have been replaced with illustrative placeholders. Online preview and Google setup require the operator to supply `JUST_US_ONLINE_ORIGIN` explicitly. Ordinary local development stays on SQLite and does not need PostgreSQL, Supabase or Docker.

The MIT copyright credit and public repository attribution are retained. The owner confirmed permission to distribute project-owned source/artwork and absence of employer/client material on December 14, 2026. That confirmation is provenance evidence; automated scanning cannot independently establish ownership.

## History and review limits

Existing Git history is retained as requested. Older commits still contain the previously documented third-party reference screenshots and deployment identifiers. They are absent from the current source archive; see [third-party notices](THIRD_PARTY_NOTICES.md). No real provider key, private key, expired or rotated real credential, real customer dataset or real account credential was identified in the bounded text scan of reachable source blobs. Public author metadata remains in Git history.

Pattern matching and visual review are bounded checks. The external upload checker must still be run on the refreshed archive, and any warning it produces must be reviewed before submission. This document does not claim that an external checker has passed.
