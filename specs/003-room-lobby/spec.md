# Feature Specification: Room, Lobby, and Reconnect

**Priority**: P1
**Depends on**: [Offline Host](../002-offline-host/spec.md)

## User stories

- As a host, I can create a room on my laptop, display a join code/QR, see readiness and team counts, and start only when enough players are present.
- As a player, I can open the local join page, enter a display name, receive a Red/Blue team, and recover my session after a brief Wi-Fi interruption while the Host runtime remains active.

## Requirements

- **RL-001**: The room MUST support 10–40 players, excluding the Host.
- **RL-002**: The room MUST reject starting with fewer than 10 active players and reject the 41st player with a clear full-room message.
- **RL-003**: The Host laptop MUST generate an opaque room ID, short join code, and local join URL/QR.
- **RL-004**: Joining MUST create a random local guest/session identity; active play MUST NOT require Firebase Authentication.
- **RL-005**: Players MUST be assigned as evenly as possible to Red and Blue; team counts differ by at most one after a join transaction.
- **RL-006**: The Host MUST see roster, readiness, team counts, local connection state, current mode, timer, and score.
- **RL-007**: Players MUST see their own name/team/readiness, round status, prompts, and current scores. Red/Blue MUST use labels/icons as well as color.
- **RL-008**: The Host MUST be able to start, pause, resume, cancel/end, and advance a match through state-checked local commands.
- **RL-009**: A player who reconnects within 30 seconds with their local session token MUST recover team, round state, and accepted score without duplicate scoring.
- **RL-010**: Host process or laptop interruption MUST end the active match without recovery. Clients MUST show an interruption message and MUST NOT silently assume Host authority or continue scoring.

## Acceptance criteria

1. **Given** 9 players, **when** the Host presses Start, **then** the game remains in the lobby and explains the 10-player minimum.
2. **Given** 10–40 players, **when** they join concurrently, **then** the local Host runtime assigns balanced teams and publishes one consistent roster/revision.
3. **Given** a room already has 40 players, **when** another player joins, **then** the request is refused and existing play is unaffected.
4. **Given** a player briefly loses Wi-Fi, **when** they reconnect with their session token, **then** their accepted score/team are restored and replayed events are idempotent.

## Adopted MVP choices

- Teams are assigned automatically to the smaller team; Host manual reassignment/lock controls are out of MVP.
- A player becomes visibly disconnected after 15 seconds without heartbeat. The Host retains their slot for a 30-second reconnect window; after that the session is removed and the slot is freed. The old token is rejected and the player must join again with the room code.
- Player reconnect reuses the same session token and in-memory identity while the Host process remains active. A Host restart ends the room.
- Unstarted Lobby, inter-round Results, and explicitly aborted rooms expire after 60 minutes without a room mutation. Completed match recaps follow the 24-hour results-retention rule.
- Host controls use a random token held in the Host browser session. Offline play does not require Firebase Auth.
