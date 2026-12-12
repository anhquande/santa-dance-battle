# Santa Dance Battle Specifications

The product requirements are split into focused Spec Kit feature specifications. Cross-feature architecture, contracts, data model, research, and implementation roadmap remain in [the shared design folder](001-santa-dance-battle/).

## Feature specifications

1. [Offline Host and local delivery](002-offline-host/spec.md) — laptop-hosted runtime, local Wi-Fi, fresh app delivery, secure local HTTPS, no-WAN gameplay.
2. [Room, lobby, and reconnect](003-room-lobby/spec.md) — Host/Player flows, room codes, 10–40 players, Red/Blue assignment, capacity, and reconnect.
3. [Motion controls and calibration](004-motion-controls/spec.md) — smartphone sensors, permission, safe handling, gesture recognition, and touch fallback.
4. [Dance modes, music, and Host video](005-modes-media/spec.md) — four modes, 90-second rounds, curated local audio/video, scoring progression, and sync.
5. [Results, privacy, and quality](006-results-privacy/spec.md) — 24-hour recap, deletion, security, accessibility, compatibility, and success measures.

## Confirmed product decisions

- No Internet is required during a match. The Host laptop serves a fresh app and local media to phones on local Wi-Fi and is authoritative for the match.
- Players accept a one-time trusted HTTPS setup for the laptop's local origin so supported browsers can request motion permission. The certificate lifecycle and device compatibility still need technical validation.
- Host account + Firebase anonymous-player sign-in was the earlier online proposal. Offline sessions use local identities; the local Host authorization mechanism and any optional Firebase role remain unresolved.
- Players hold the phone securely at chest/waist level and perform small guided motions.
- A match includes Rhythm Dance, Crazy Dance, Team Battle, then Final Battle last. The Host orders the first three; cumulative team points decide the match.
- Scoring uses Audition-inspired `PERFECT`, `GREAT`, `COOL`, `BAD`, and `MISS` timing judgements with combo scoring. The team with more cumulative points wins; equal totals are a draw. Exact timing windows, point values, and combo multipliers remain to be set.
- Host runs on Windows 11. If the Host app/laptop is interrupted during a match, that match ends and cannot be recovered. Temporary player Wi-Fi reconnect is supported only while Host remains active.
- Each self-produced local MP4 guide video contains the round soundtrack; it is the only audio source for that round. The MP4 catalog spans Christmas, Pop, Funk, Disco, and Electronic music; soundtrack rights/ownership remain a launch gate.
- The game has no analytics/telemetry and does not collect ages or implement in-game consent. The Host/organizer handles player agreement outside the game.
- Results remain available for 24 hours, then local session data and guest profiles are deleted. No persistent player leaderboard is planned.
- Results remain available for 24 hours, then local session data and guest profiles are deleted. No persistent player leaderboard is planned.

## Shared design artifacts

- [Architecture and implementation plan](001-santa-dance-battle/plan.md)
- [Local LAN protocol contracts](001-santa-dance-battle/contracts.md)
- [Local Host data model](001-santa-dance-battle/data-model.md)
- [Research and technical constraints](001-santa-dance-battle/research.md)
- [Future implementation tasks](001-santa-dance-battle/tasks.md)
- [Requirements quality checklist](001-santa-dance-battle/checklists/requirements.md)
