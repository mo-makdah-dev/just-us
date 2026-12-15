# Known limitations

- One authoritative server owns an aggregate JSON/JSONB dataset. Mutations serialize and clone aggregate state. Active-active scaling is unsupported.
- PostgreSQL bootstrap requires a role able to create and own private tables; migrations and runtime privileges are not separate.
- Rate limits are in memory and reset on restart. Socket.IO supports WebSockets only, without a polling fallback.
- Chat is capped at 200 messages per room and filtered after 30 days during cleanup.
- Backup restore clears all rooms (including account rooms), sessions and invitations; it preserves recoverable accounts. It is not a room-preserving restore.
- Signing in while occupying a guest room preserves its temporary seat; it does not automatically convert the room into a persistent account room. Create account rooms while signed in.
- Recovery uses a private one-use key rather than email. Provider linking is not implemented. Google requires explicit hosted configuration and is disabled in isolated mode.
- Only tic-tac-toe is implemented. Stored scores require accounts. Additional game descriptions in historical plans are not implemented capabilities.
- SQLite uses Node.js 24's experimental built-in API and exclusive storage ownership. Two app processes must not share one SQLite dataset.
- Native mobile devices, all browser engines and every hosting proxy are not covered by Chromium automation.
- Project-owned source is available under the [MIT License](../LICENSE). Five removed reference-site screenshots remain in authentic Git history; the source package contains no Git history or reference screenshots. See [third-party notices](THIRD_PARTY_NOTICES.md).
