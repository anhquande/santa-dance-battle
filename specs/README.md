# Santa Dance Battle Specifications

The product requirements are split into focused Spec Kit feature specifications. Cross-feature architecture, contracts, data model, research, and implementation roadmap remain in [the shared design folder](001-santa-dance-battle/).

## Feature specifications

1. [Offline Host and local delivery](002-offline-host/spec.md) — laptop-hosted runtime, local Wi-Fi, fresh app delivery, secure local HTTPS, no-WAN gameplay.
2. [Room, lobby, and reconnect](003-room-lobby/spec.md) — Host/Player flows, room codes, 2–40 players, Red/Blue assignment, capacity, and reconnect.
3. [Motion controls and calibration](004-motion-controls/spec.md) — smartphone sensors, permission, safe handling, gesture recognition, and touch fallback.
4. [Dance modes, music, and Host video](005-modes-media/spec.md) — four modes, 90-second rounds, curated local audio/video, scoring progression, and sync.
5. [Results, privacy, and quality](006-results-privacy/spec.md) — 24-hour recap, deletion, security, accessibility, compatibility, and success measures.

## Confirmed product decisions

- No Internet is required during a match. The Host laptop serves a fresh app and local media to phones on local Wi-Fi and is authoritative for the match.
- Players accept a one-time trusted HTTPS setup for the laptop's local origin so supported browsers can request motion permission. The certificate lifecycle and device compatibility still need technical validation.
- Offline MVP uses random local Host/player session tokens; Host controls are available from the Host browser session only. Firebase Auth, Realtime Database, Cloud Functions, Storage, and GitHub Pages are not in the active-match path. Firebase may be considered later for an explicitly online mode.
- Players hold the phone securely at chest/waist level and perform small guided motions.
- Rooms now support 2–40 players, excluding the Host; the Host requires at least two connected, ready players to start.
- A match includes Rhythm Dance, Crazy Dance, and Team Battle in a Host-selected order, then Final Battle last. Team Battle prompts alternate Red and Blue. Cumulative team points decide the match.
- The prototype scoring version 1 uses `PERFECT`/`GREAT`/`COOL`/`BAD` windows of 55/110/180/260 ms, base points 100/70/40/10 (MISS 0), combo reset on BAD/MISS, and +10% multiplier per 10 consecutive judgements. These are provisional implementation defaults inspired by Audition; they need gameplay review before release.
- Host runs on Windows 11. If the Host app/laptop is interrupted during a match, that match ends and cannot be recovered. Temporary player Wi-Fi reconnect is supported only while Host remains active.
- Each self-produced local MP4 guide video contains the round soundtrack; it is the only audio source for that round. The MP4 catalog spans Christmas, Pop, Funk, Disco, and Electronic music; soundtrack rights/ownership remain a launch gate.
- The game has no analytics/telemetry and does not collect ages or implement in-game consent. The Host/organizer handles player agreement outside the game.
- Results remain available for 24 hours, then local session data and guest profiles are deleted. No persistent player leaderboard is planned.
- Automatic team balancing assigns each new player to the currently smaller team; manual reassignment is out of MVP. The current UI language is English.
- The prototype serves HTTP on loopback by default. LAN play requires a trusted local HTTPS certificate; safe certificate provisioning, rotation, removal, and physical iOS Safari/Android Chrome validation remain unresolved release blockers. No MP4 samples are bundled; organizers supply self-produced assets.
- GitHub Pages may host an optional download or preview only. It cannot provide the authoritative offline match runtime.
- Results remain available for 24 hours, then local session data and guest profiles are deleted. No persistent player leaderboard is planned.

## Shared design artifacts

- [Architecture and implementation plan](001-santa-dance-battle/plan.md)
- [Local LAN protocol contracts](001-santa-dance-battle/contracts.md)
- [Local Host data model](001-santa-dance-battle/data-model.md)
- [Research and technical constraints](001-santa-dance-battle/research.md)
- [Future implementation tasks](001-santa-dance-battle/tasks.md)
- [Requirements quality checklist](001-santa-dance-battle/checklists/requirements.md)
