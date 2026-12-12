# Local Host Data Model

Offline match data lives on the Host laptop in an embedded SQLite database and a read-only local media catalog. No Firebase Realtime Database paths are used for active play. Every stored entity is versioned where its schema may evolve. Timestamps are UTC epoch milliseconds; the Host laptop clock is authoritative.

## Entities

| Entity/table | Key fields | Owner / writer | Retention |
|---|---|---|---|
| `rooms` | `roomId`, `roomCodeHash`, `hostSessionId`, `phase`, `revision`, `createdAt`, `completedAt`, `recapExpiresAt`, `settings`, `activeRoundId` | Host runtime only | Room and recap expire 24h after match completion; interrupted matches are marked ABORTED; idle-lobby TTL TBD |
| `members` | `roomId`, `sessionId`, `displayName`, `role`, `team`, `joinedAt`, `ready`, `active`, `sessionTokenHash`, `scoreTotal` | Host runtime only; clients can request only their own allowlisted readiness change | Deleted 24h after match completion |
| `presence` | `roomId`, `sessionId`, `connected`, `lastSeenAt`, `clientSessionId` | In-memory Host runtime | Ephemeral; reconstructed on reconnect |
| `rounds` | `roomId`, `roundId`, `index`, `mode`, `videoId`, `phase`, `startAtEpochMs`, `durationMs`, `endAtEpochMs`, `revision`, `promptVersion`, `scoringVersion`, `result` | Host runtime only | Deleted 24h after match completion |
| `prompts` | `roomId`, `roundId`, `promptId`, `sequence`, `gesture`, `targetAtEpochMs`, `windowBeforeMs`, `windowAfterMs`, `teamTurn?` | Host runtime only | Deleted with round data |
| `team_scores` | `roomId`, `roundId`, `team`, `score`, `combo`, `updatedAt`, `acceptedEventCount` | Host runtime only | Deleted with round data |
| `player_scores` | `roomId`, `roundId`, `sessionId`, `score`, `combo`, `lastSequence`, `updatedAt` | Host runtime only | Deleted with round data |
| `event_receipts` | `roomId`, `roundId`, `sessionId`, `eventId`, `status`, `judgement?`, `acceptedPoints?`, `comboAfter?`, `reason?`, `createdAt`, `sequence` | Host runtime only; idempotency ledger | Deleted with session data, no later than 24h after match completion |
| `guide_video_manifest.json` | `videoId`, `title`, `mode`, `category`, `bpm`, `beatOffsetMs`, `assetPath`, `format=mp4`, `durationMs`, `audioSource=embedded`, `videoVersion`, `enabled` | Self-produced content bundled/updated by Host operator | Persists on laptop; references local MP4 files whose embedded soundtrack is the round audio source |
| `match_results` | `roomId`, `winner` (`RED`, `BLUE`, or `DRAW`), `teamTotals`, `roundSummaries`, `completedAt`, `recapExpiresAt`, `schemaVersion` | Host runtime only | Available for 24h recap, then deleted; no persistent player leaderboard |

## Identity, access, and constraints

- Players receive random local session IDs and scoped tokens on join. The token hash is stored; the raw token is returned once and kept in the player's browser session storage.
- The Host session is created by the laptop runtime. Whether to require a local PIN or an optional online account is an unresolved product decision. An interrupted Host session is not recoverable; any persisted interrupted match is marked ABORTED on startup and is not resumed.
- Room code is discovery only. It is not a host credential; host control uses a separate random secret that must not be exposed in a player QR code.
- Host is separate from the 10–40 player capacity. Each active player has exactly one team, Red or Blue. Team assignment maintains a count difference <= 1.
- Player names are plain text, length-limited (suggest 2–20 Unicode grapheme clusters), escaped/rendered as text, and need not be unique.
- No raw motion samples, Firebase Auth records, or online account tokens are stored in the local match database.
- Self-produced MP4 files reside in the local media directory and include the round soundtrack; the guide-video manifest stores genre, BPM, beat offset and asset path. The organizer is responsible for ensuring rights/ownership for embedded music. Do not accept player media uploads.
- A local transaction guards concurrent joins and state changes; one accepted gesture event per allowed prompt window has one `eventId` receipt and cannot score twice.
- The Host assigns each gesture a versioned Audition-inspired timing judgement (`PERFECT`, `GREAT`, `COOL`, `BAD`, `MISS`) and applies the configured points/combo rules. The team with the higher cumulative score wins; equal totals produce `DRAW`.
- A scheduled local cleanup removes completed session rows and guest profile data at `recapExpiresAt`; it does not delete the Host app, media catalog, or Host operator account. There is no analytics or telemetry store.
- Whether local guest records are later linked to Firebase identities is out of MVP scope unless online sync is approved.

## Example room record (logical JSON view)

```json
{
  "schemaVersion": 1,
  "roomId": "random-local-room-id",
  "roomCodeHash": "server-side-hash",
  "hostSessionId": "local-host-session",
  "phase": "LOBBY",
  "revision": 12,
  "createdAt": 1797030000000,
  "completedAt": null,
  "recapExpiresAt": null,
  "settings": {"minPlayers": 10, "maxPlayers": 40, "roundDurationMs": 90000, "playlistId": "holiday-mix-v1"},
  "playerCount": 18,
  "teamCounts": {"RED": 9, "BLUE": 9},
  "activeRoundId": null
}
```

## Example round record

```json
{
  "schemaVersion": 1,
  "roundId": "local-round-id",
  "index": 2,
  "mode": "RHYTHM_DANCE",
  "videoId": "guide-042",
  "phase": "COUNTDOWN",
  "startAtEpochMs": 1797030120000,
  "durationMs": 90000,
  "endAtEpochMs": 1797030210000,
  "revision": 4,
  "promptVersion": 1,
  "scoringVersion": 1
}
```

## Access patterns

- Host laptop UI reads the full local room projection, roster, readiness/presence, team totals, and current round.
- Player UI reads public room state, its own membership/score, shared prompts, and team totals over the local protocol.
- Do not broadcast session token hashes, host credentials, hidden player data, or full event receipts.
- Persist compact projections and event receipts locally; never persist sensor arrays or raw motion streams.
