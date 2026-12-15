# Local LAN Protocol Contracts

Conceptual v1 contracts for the offline match hosted by the Host laptop. These are local HTTPS/WebSocket messages, not Firebase callable functions. The laptop is the authoritative server. No match command may require internet access.

## Common envelope and rules

Every client command uses `{schemaVersion:1, requestId, type, roomId?, sessionToken?, payload}`. Every response includes `{schemaVersion:1, requestId, ok, serverNowEpochMs, roomRevision, payload?, error?}`. Server events use `{schemaVersion:1, eventId, type, roomId, roomRevision, serverNowEpochMs, payload}`.

- Transport is a secure local origin plus `wss://` (or WebSocket upgraded from the same trusted HTTPS origin). Phones complete the accepted one-time certificate trust setup before sensor permission is requested.
- The laptop creates random local session IDs and scoped session tokens. Firebase Auth is not required for a match. Player tokens are private to each browser session and are not room codes.
- The Host token is held only by the Host browser session. HTTP and WebSocket requests carrying an Origin header must match the served origin; the local server does not enable cross-origin access.
- Room code is discovery only, not host authorization. Host controls require a separate host token and remain hidden from player clients.
- Suggested bounds: display name 2–20 graphemes; payload <= 2 KB; unknown fields/enums are rejected; enforce per-session and per-room rate limits. Raw accelerometer/gyro/orientation samples and client-supplied scores are forbidden.
- Commands are idempotent by `requestId`; gesture submissions are idempotent by `eventId`. Retries return their original result.
- Error codes: `ROOM_NOT_FOUND`, `ROOM_FULL`, `ROOM_CLOSED`, `UNAUTHENTICATED_LOCAL_SESSION`, `PERMISSION_DENIED`, `INVALID_ARGUMENT`, `FAILED_PRECONDITION`, `DUPLICATE_EVENT`, `RESOURCE_EXHAUSTED`, `LOCAL_SERVER_UNAVAILABLE`.

## Local commands

### `host.createRoom`

Invoked from the Host laptop UI. Request: `{requestId, payload:{displayName, settings?}}`. Server creates a local Host session, opaque room ID, short join code, initial revision and expiry. Response includes `{roomId, roomCode, joinUrl, hostSessionToken, phase:"LOBBY", roomRevision}`. No cloud account check is performed during offline play; local Host authorization policy remains unresolved. If the Host process/laptop is interrupted during a match, the match is aborted and cannot be resumed.

### `player.joinRoom`

Request: `{requestId, payload:{roomCode, displayName}}`. Server validates room/open state/capacity, creates a random local guest session, idempotently resumes only when a valid prior session token is presented, and assigns the smaller team. Response: `{sessionToken, member:{sessionId,displayName,team,ready}, roomRevision}`.

### `player.setReady`

Request: `{requestId, roomId, sessionToken, payload:{ready:boolean}}`. Updates only the caller's readiness while phase is `LOBBY` or `RESULTS`.

### `host.startRound`

Request: `{requestId, roomId, hostSessionToken, expectedRevision, payload:{mode?,videoId?}}`. Validates 2–40 connected players, readiness, mode progression, local self-produced MP4 availability and beat metadata, and no active round, then schedules a shared start. The MP4's embedded soundtrack is the sole round audio source. Response includes round ID/index, mode, local video/audio metadata, `startAtEpochMs`, `durationMs:90000`, `endAtEpochMs`, revision and laptop time.

### `host.pauseRound` / `host.resumeRound` / `host.endRoom` / `host.advanceRound`

Host-token commands include `expectedRevision`. Server validates phase transitions, records remaining duration on pause, schedules a fresh shared start on resume, and finalizes results once. Final Battle always follows the three host-ordered regular modes; match winner is cumulative team points.

### `host.updateSettings`

Request: `{requestId, roomId, hostSessionToken, expectedRevision, payload:{modes:[mode1,mode2,mode3,"FINAL_BATTLE"]}}`. Allowed only in the lobby. The first three entries must be a permutation of Rhythm Dance, Crazy Dance, and Team Battle; Final Battle is fixed last.

### `player.submitGesture`

Request: `{requestId,eventId,roomId,roundId,promptId,sequence,clientEventAtEpochMs,gesture,inputMethod}` where gesture is one of `SHAKE`, `TILT_LEFT`, `TILT_RIGHT`, `RAISE`, `LOWER`, `ROTATE_CW`, `ROTATE_CCW` and input method is `MOTION` or `TOUCH`. Server checks session, membership, room/round phase, prompt, active Team Battle turn, sequence, timestamp skew, gesture match and rate limit; scores idempotently. Response contains accepted/rejected status, reason, Audition-inspired judgement (`PERFECT`, `GREAT`, `COOL`, `BAD`, or `MISS`), points, combo and score delta. Timing windows, points and combo multipliers come from the versioned scoring configuration. Server accepts no raw sensor vector, client points, client team, or client target time.

Scoring version 1 prototype defaults: absolute timing windows are PERFECT ≤55 ms, GREAT ≤110 ms, COOL ≤180 ms, BAD ≤260 ms, otherwise MISS; base points are 100/70/40/10/0. BAD or MISS resets combo. Every 10 consecutive non-BAD judgements add a 0.1 multiplier. Team Battle prompts alternate Red/Blue. These defaults need playtesting before release.

## Server events / subscriptions

After joining, clients may subscribe to narrow local projections and receive:

- `room.snapshot`: public room phase/revision, roster projection, team counts and active round ID.
- `round.scheduled`: mode, local track metadata, prompt timeline version, shared start/end and server clock sample.
- `prompt.changed`: prompt ID, gesture, target time and optional Team Battle turn.
- `score.delta`: authoritative team and player score projection; never raw sensor data.
- `presence.changed`: advisory connection status.
- `round.result` / `match.result`: finalized score, winner (`RED` or `BLUE`) or `DRAW`, recap expiry.
- `room.closed`: terminal state and reason.

Clients MUST NOT write room phase, round state, prompt schedule, team assignment, scores, result, track catalog, or another participant's data. The local server writes the embedded store and broadcasts permitted projections.

## State and offline semantics

- Phases: `LOBBY`, `COUNTDOWN`, `ACTIVE`, `PAUSED`, `RESULTS`, `COMPLETE`, `HOST_DISCONNECTED`, `CANCELLED`, `EXPIRED`.
- Modes: `RHYTHM_DANCE`, `CRAZY_DANCE`, `TEAM_BATTLE`, `FINAL_BATTLE`.
- Categories: `CHRISTMAS`, `POP`, `FUNK`, `DISCO`, `ELECTRONIC`.
- Laptop server time is authoritative. Player device time is advisory and corrected by local request/response samples.
- Local guest identity is session-scoped. Cross-device recovery and optional Firebase identity linking are not specified for MVP.
- Player presence becomes offline after 15 seconds without a successful heartbeat. The server retains the session for 30 seconds from the last heartbeat; reconnecting with the same token before expiry restores the same roster entry, team, and score. At expiry, the old session is removed and its slot is freed.
- An unchanged `LOBBY`, inter-round `RESULTS`, or `ABORTED` room expires after 60 minutes. Completed results follow their separate 24-hour recap retention.
- A match and all media remain available over local Wi-Fi when WAN is disconnected. Firebase services, GitHub Pages, STUN/TURN, and external streaming are not in the active match path.
- Completed result summaries are available to local room members for 24h. Local cleanup deletes room membership, player/team round scores, prompts, event receipts, result summary and guest profiles after that window. Whether a future online identity exists is separate and unresolved. No persistent leaderboard/history API exists in MVP.

## Security contract

- Bind the local service only to the intended Wi-Fi/LAN interface; avoid exposing the host service to public interfaces.
- Use a browser-trusted HTTPS certificate on the Host local origin and `wss://`; never instruct guests to ignore certificate warnings. The selected one-time trust setup requires a reviewed provisioning/revocation process.
- Generate unguessable local session tokens, keep Host token separate, revoke sessions when removed, and rate-limit join attempts and gesture submissions.
- Validate all fields, state transitions, time windows, sequences, duplicate IDs and room membership in the laptop runtime.
- File/media access is limited to the approved local catalog. No player uploads are accepted.
- A local Wi-Fi attacker may observe or attempt to join the room; the threat model, host approval option and router/client isolation requirements remain to be decided.
