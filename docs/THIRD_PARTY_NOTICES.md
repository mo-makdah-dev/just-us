# Third-party notices and asset provenance

Reviewed December 14, 2026. The original application source, documentation and source-generated artwork owned by the repository owner are available under the [MIT License](../LICENSE). Dependencies retain their own licenses. Third-party branding and historical third-party reference images are excluded from this grant. This document records evidence and provenance, not a transfer of rights in third-party material.

## Dependencies

`package-lock.json` pins the installed versions. [The dependency inventory](DEPENDENCY_LICENSES.csv) lists all 244 platform-inclusive package entries: 226 declare MIT, five Apache-2.0, seven ISC, two BSD-3-Clause, two MPL-2.0 and one 0BSD. `xmlhttprequest-ssl` 2.1.2 omits a lockfile license field; its installed `LICENSE` supplies the MIT permission notice, including its existing copyright attribution.

Runtime dependencies React, React DOM, Express, Socket.IO/client, pg, Supabase JS and Zod declare MIT. TypeScript and Playwright declare Apache-2.0. Development accessibility packages `axe-core` and `@axe-core/playwright` declare MPL-2.0. Retain their license and source-file notices when distributing them; this repository does not relicense those files. Other transitives retain their recorded MIT, ISC, BSD or 0BSD terms.

The source ZIP does not vendor dependencies, Chromium or PostgreSQL binaries. Installation retrieves dependency distributions with their own LICENSE/COPYING/NOTICE files. Native embedded PostgreSQL and browser distributions include component notices beyond their npm wrapper's metadata. Preserve those shipped notices if redistributing dependencies or built bundles. Lockfile metadata is not an independent upstream source audit.

## Application artwork

Room scenes, game covers, favicon, navigation icons and avatar presets are constructed in source/CSS/SVG; pixel designs are generated locally by the editor. Game audio is synthesized by browser Web Audio and remains optional. No downloaded game-asset pack, external font file, recorded audio or remote image is required for local operation. The inline Google sign-in mark identifies the optional provider; Google branding rights are not transferred by this source package.

The repository owner confirmed ownership or permission to distribute the application source and source-generated artwork and confirmed the absence of confidential employer/client material on December 14, 2026.

The 38 files in `docs/redesign-preview` are historical application screenshots. Their source blobs match the earlier full visual audit, which found synthetic Alex/Jamie and timestamped test identities, empty password fields and no real contact details, credentials or personal photographs. Their capture fixture is `tests/e2e/modern-responsive.spec.ts`. No embedded text/EXIF metadata was found in that audit. These screenshots describe earlier UI states; they are not evidence that placeholder games are implemented. The current screenshots introduce no new source blobs.

## Removed reference screenshots

Five unused third-party website screenshots were removed from `docs/design-references`: Discord, Gather, Headspace, Linear and Paired. Redistribution permission was not documented. Design-source links remain as historical context; the screenshots are absent from current source and the portable ZIP.

The original image blobs remain reachable in authentic Git history, including commit `c05dd1e`; no history was rewritten and no redistribution permission is claimed for those historical third-party images. The source ZIP excludes `.git` entirely. Existing Git author identity metadata is also retained in the repository and omitted from the source ZIP.
