# Feature Specification: Offline Host and Local Delivery

**Priority**: P1
**Status**: Product requirements confirmed; secure-origin implementation details remain open.

## User story

As a host, I can run the game from my personal laptop, serve a fresh app and approved media to player phones on local Wi-Fi, and complete a match without Internet.

## Requirements

- **OH-001**: The Host laptop MUST serve the host/player web app and required match media to devices on the same local Wi-Fi.
- **OH-002**: The active match MUST NOT depend on WAN access, GitHub Pages, Firebase Auth, Realtime Database, Cloud Functions, Storage, external streaming, STUN, or TURN.
- **OH-003**: The Host laptop MUST be the authoritative local server for membership, phase transitions, shared clock, prompts, scoring, results, and 24-hour recap cleanup.
- **OH-004**: The laptop MUST have the app bundle and rights-approved media locally before a match begins.
- **OH-005**: The laptop MUST serve the app from a browser-recognized secure local HTTPS origin. Players accept a one-time trusted-origin setup before using motion sensors.
- **OH-006**: If local sensor access cannot be established or permission is denied, the app MUST clearly explain the state and offer touch controls.
- **OH-007**: GitHub Pages and Firebase MAY support optional online download, catalog distribution, or post-match sync, but MUST NOT be required during an offline match.
- **OH-008**: The Host runtime MUST bind to the intended local Wi-Fi interface and MUST NOT expose host controls to unauthenticated LAN clients.
- **OH-009**: The supported Host operating system MUST be Windows 11.
- **OH-010**: If the Host application or laptop is interrupted, the active match MUST be treated as aborted and MUST NOT be resumed or recovered. Players MUST be told the room has ended and must rejoin a newly created room if the Host starts again.

## Acceptance criteria

1. **Given** WAN access is disconnected and the Host laptop plus phones share a local Wi-Fi network, **when** the Host starts the local runtime, **then** the laptop serves the app and creates a room without an online request.
2. **Given** the local runtime is active, **when** 10–40 players join, **then** room state, media, rounds, scores, and results continue without Firebase or other WAN requests.
3. **Given** the player phone has completed the one-time trusted HTTPS setup, **when** the player taps Enable motion, **then** the browser requests sensor permission from the secure local origin.
4. **Given** the Host process or laptop is interrupted, **when** players lose the authoritative Host connection, **then** the match is marked interrupted and no client continues scoring or claims that the match was recovered.

## Open decisions

- Local Host authorization method (local PIN, laptop-only control, or another approach).
- Trusted certificate provisioning, rotation, removal, and local hostname/discovery flow.
- Whether Firebase and GitHub Pages remain as optional online services.
- Idle-room expiry for rooms that were not interrupted during an active match.
