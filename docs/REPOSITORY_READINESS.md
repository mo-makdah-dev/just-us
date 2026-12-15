# Repository readiness

Maintenance review: December 14, 2026. This report describes the current personal multiplayer application and bounded engineering checks. Historical phase and deployment reports preserve earlier development states; the README and current architecture/local/testing guides take precedence.

## Maintained scope

The existing React/TypeScript/Vite frontend, Express/Socket.IO/Zod backend, npm workspaces, Node.js 24, SQLite/PostgreSQL adapters, Vitest and Playwright are retained. No additional game, social capability, authentication provider, infrastructure or database redesign is introduced.

Guest and account rooms, invitations, authentication, sessions, profiles/pixels, relationships/private labels, room chat, permissions, reconnection, single tic-tac-toe matches, knockout tournaments, leagues, spectators, account scores and persistence remain supported. Source inspection found ordinary social and multiplayer functionality; normal application access-control tests remain.

## Maintenance changes

- Default development and the Windows launcher now use a dedicated loopback SQLite environment. Explicit online/deployment entry points remain available.
- Local startup ignores inherited deployment configuration and environment files, disables external authentication, fixes HTTP/WebSocket origin and storage selection, and accepts only explicitly local port/dataset options.
- A player whose room is deleted remotely returns from the obsolete room URL to the appropriate landing/dashboard route.
- Chat timestamps and message-option controls use sufficient contrast against chat-bubble backgrounds.
- Browser regressions now follow current profile/navigation links, invitation choices, compact controls, avatar editing and self-selected game seats. Invalid oversized synthetic usernames were shortened.
- Shared-IP browser tests have an explicit test-only Socket.IO handshake quota, matching the existing HTTP test-quota pattern; production remains capped at 60 handshakes per minute.
- Tests follow the existing account-only score policy and randomized knockout seeding. The loopback-only smoke validates both guest and account results, rather than demanding guest score rows.
- Five unnecessary third-party reference screenshots are removed from current source. Existing Git history is retained.
- Current engineering documentation replaces superseded setup and architectural claims. Dependency versions/ranges and project licensing are preserved from the existing maintenance branch.

## Regression investigation

The preceding report recorded 146 passing unit/integration tests, 18 passing browser tests and nine browser failures. Its guest-score smoke failed because it expected stored guest totals contrary to the account-only policy.

| Earlier failure | Diagnosis and correction |
| --- | --- |
| Account/profile and People tests | Obsolete My account/tab/back buttons and always-visible avatar editor; use current accessible navigation and drawing controls |
| Non-game audit | Superseded Help/export/session-control buttons and an oversized username; exercise supported account endpoints and real cross-session revocation without adding UI |
| Saved-room workflow | Old inline friend-invite controls, old room-entry/remove labels and outdated guest invitation flow |
| Room design | Library titles are strong text inside buttons; enabled tic-tac-toe and disabled placeholder cards remain checked |
| Remote room deletion | Actual stale-route defect; transition the affected browser out of the deleted room |
| Invitation tests | The current flow offers login/guest choice before nickname entry |
| Tic-tac-toe browser tests | Shared waiting-room radios, player-controlled seats and readiness replaced the old owner checkboxes/select |
| Guest score assertions | Guests finish matches without stored rows; account matches still require exact totals |
| Full-suite Linux socket failure | Independent browser users shared one localhost IP and exhausted the normal 60/minute handshake budget; supply a test-only quota and test that production ignores overrides |
| Additional async toggle failure | A controlled permission switch waits for the server acknowledgement; click then poll its checked state |
| Newly reached chat accessibility check | Timestamp contrast was below WCAG AA; minimally darken timestamp/option text |

No test was disabled to hide a failure, no fixed delay was introduced and no existing assertion was weakened to bypass intended functionality. Coverage includes refreshed guest play, exact account scores and a complete knockout competition. The suite contains 28 browser cases, including the added knockout case.

Signing up or signing back in while occupying a guest room preserves the temporary seat; it does not automatically convert that guest room into a saved account room. The regression returns to the original room URL rather than expecting a nonexistent saved-room card.

## Privacy, assets and history

The reachable baseline history review inspected 684 objects and 391 file blobs. Token/private-key/JWT/credential-URL/literal/email patterns produced 67 candidates, all in synthetic test fixtures. No real credential was identified. Current verification scripts additionally contain explicitly synthetic conflicting configuration; no real values are used or printed. No production account, private message, live database or production export was accessed.

All 43 reachable image blobs consist of five third-party reference screenshots and 38 historical synthetic application screenshots. The latter match the earlier complete visual audit and contain no newly introduced image blobs. The owner confirmed source/artwork distribution permission and absence of confidential employer/client content on December 14, 2026. The five third-party screenshots remain in authentic history; no rights are asserted for those historical blobs. Current source and the source package omit them. The ZIP excludes Git history and its author metadata.

The repository remains public. The maintenance baseline had no project-wide open-source license; a subsequent licensing-only update adds the [MIT License](../LICENSE) for owner-held application source, documentation and source-generated artwork. [Third-party notices](THIRD_PARTY_NOTICES.md) and [the exact dependency inventory](DEPENDENCY_LICENSES.csv) document dependency metadata and asset origin. Required dependency notices are retained in their distributions. No blanket upstream provenance or legal certification is claimed.

## Verification

The checks below were executed on the maintenance source. Dependency/browser provisioning and npm advisory queries require network access; isolated runtime does not. Checks use disposable synthetic databases/accounts and never invoke explicit online/hosted deployment scripts. Render configuration keeps automatic deployment off; the GitHub workflow performs verification only.

| Check | Observed result |
| --- | --- |
| Fresh locked Windows installation | Passed, 244 packages |
| TypeScript and production build | Passed |
| Windows unit/integration | 148 passed, 21 files, including embedded PostgreSQL and exact production-handshake-limit coverage |
| npm advisory query | Zero reported vulnerabilities on review date |
| Source and compiled local verification | Passed; conflicting configuration ignored, SQLite selected, external authentication disabled, signup/login and restart persistence passed |
| Browser network monitor | Source: 39 loopback HTTP requests and two loopback WebSockets; compiled: five loopback HTTP requests and one loopback WebSocket; zero external browser requests |
| Guest/account smoke | Passed in source and compiled modes; validated winning boards, no guest rows, exact account totals and synthetic cleanup |
| Windows browser suite | 28 passed; six corrected cases and ten repeated multiplayer cases also passed |
| Linux browser suite | 28 passed with only loopback networking; the prior shared-IP handshake-budget failure is corrected |
| Native Linux offline build/unit/integration | Passed with four CPUs and no external routes: 147 passed, one existing Windows-only skip |
| Native Linux runtime and smoke | Source and compiled verification passed with no external routes, including both guest/account smoke matches and restart persistence |
| Browser provisioning | Matching Chromium and Linux shared libraries installed before offline checks; the initial missing-library failure is resolved |

See [testing](TESTING.md) for exact commands and [offline development](OFFLINE_DEVELOPMENT.md) for provisioning. No checks against the live application are part of this report. Physical mobile devices and browser engines other than Chromium are not verified.

## Portability and remaining limits

See [known limitations](KNOWN_LIMITATIONS.md): one state owner, aggregate persistence, WebSocket-only transport, in-memory rate limits, bounded chat, and restore's deliberate deletion of all rooms. Google stays disabled locally. SQLite is Node's experimental built-in API. The project's MIT license does not change dependency licenses or grant rights in third-party material.

The historical third-party reference-image rights remain undocumented; those images are excluded from current source/distribution without altering history. Ownership of current source/artwork is confirmed by the owner. Exact third-party mirror coverage and physical devices depend on the target environment. Linux checks used four CPUs and a host with approximately 7.6 GiB RAM, within the intended four-core/16 GB budget; no formal peak-memory benchmark was performed. Source ZIP generation and fresh extraction checks are recorded in the accompanying release report.
