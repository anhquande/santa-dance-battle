# Implementation Plan: Santa Dance Battle

**Status**: Prototype implementation in progress. See [tasks.md](tasks.md); LAN HTTPS and physical-device validation remain release blockers.
**Input**: [feature specifications index](../README.md), the focused specs linked there, [constitution](../../.specify/memory/constitution.md), and [research.md](research.md).

## Technical context

- **Frontend**: Framework-free TypeScript using browser-native Web Components/DOM APIs, built by Vite. In offline mode, the Host laptop serves the app and assets to phones over local Wi-Fi; GitHub Pages may provide an online download/preview but is not needed during a match.
- **Identity and data**: A local Node.js Host runtime is authoritative for room state, local guest membership, timing, media, and scoring. Offline rooms use random per-session credentials. Firebase is deferred to a separate future online mode.
- **Target platforms**: Host laptop runs Windows 11; player devices target current and previous major iOS Safari and Android Chrome. Motion input requires a browser-recognized secure context, and local HTTPS/certificate behavior is an open architecture gate.
- **Repository baseline**: a framework-free TypeScript/Vite client and Node.js/SQLite Host runtime now exist. No Firebase project or deployment configuration is required for offline play. The prototype is not release-ready.
- **Offline-host constraints**: The app bundle and approved media must be present on the laptop. Phones join its local Wi-Fi address. Players accept one-time trust setup for local HTTPS; define safe certificate provisioning, rotation, and removal. Do not rely on users bypassing browser certificate warnings.
- **Performance boundaries**: 40 players per room; compact gesture events only, not sensor samples. Use a local WebSocket or equivalent local protocol and load-test event fanout and scoring on the target laptop.
- **Persistent store**: Use an embedded local store (proposed SQLite) for the 24-hour recap and cleanup; an interrupted Host match is not recoverable. No cloud database is required during a match.

## Proposed architecture

```text
Player phones (browser on local Wi-Fi)
  ├─ App shell served by Host laptop
  ├─ Sensor adapter (secure-context gate) or touch adapter
  ├─ Local gesture classifier ──> normalized gesture event
  └─ Local WebSocket/HTTPS connection
                 │
Host laptop local Node.js runtime (authoritative for offline match)
  ├─ Serves app shell and approved local audio/video assets
  ├─ Owns room, membership, round clock, prompts, scoring, results and cleanup
  ├─ Host display: lobby, mode/video playback, scoreboard and controls
  └─ Future optional online distribution/integration, outside the active match: Firebase/GitHub Pages
```

### Trust and ownership boundaries

- Browser code is untrusted. The local Host runtime validates per-session credentials, membership, host authority, room phase, round id, host-clock window, schema, sequence, and rate limits.
- The Host runtime owns state transitions and score adjudication. Local transactions and idempotency receipts prevent duplicate scores and conflicting host actions. Client feedback is provisional until the local authority accepts it. If the Host process/laptop is interrupted, the match ends and is not resumed.
- Players cannot write score totals, round phase, team assignment, prompt timeline, host identity, or track authorization directly. Host controls require the local Host session token. Firebase Auth is excluded from offline play.
- Sensor adapter classifies motion in memory; raw samples are not serialized or logged. A touch adapter emits equivalent normalized gesture intents.
- Dance-guide videos are self-produced MP4 files stored locally, each containing the round soundtrack. The selected MP4 is the single audio/video source for the round. Local files and beat metadata are validated at startup.
- A browser-recognized secure context for phones connecting to the laptop is a hard gate. The one-time trust choice requires security review and real-device validation; a plain HTTP LAN page may disable motion APIs even when every device is on the same Wi-Fi.

### Room state machine

`LOBBY → COUNTDOWN → ACTIVE → RESULTS → LOBBY` for each round; final round results transition to `COMPLETE`. The Host laptop runtime validates transitions and increments a room revision. Host process/laptop interruption transitions the active match to an unrecoverable `ABORTED` outcome; players must rejoin a newly created room.

### Beat clock and synchronization

The laptop runtime assigns `startAtEpochMs`, `durationMs=90000`, track BPM/beat offset, and a versioned prompt sequence. Clients estimate offset to the laptop clock using bounded request/response samples, schedule audio/visual cues against the shared target, and resync on reconnect/resume. Round deadlines and accepted event windows use laptop-authoritative time; clients never advance match state.

### Gesture recognition design

Calibrate still baseline and device orientation after explicit opt-in. Normalize accelerometer acceleration (prefer linear acceleration when available), rotation rate, and orientation angles into device-independent axes. Apply low-pass filtering, dead zones, hysteresis, minimum separation, and per-device sensitivity feedback. Recognize a small deterministic vocabulary: `SHAKE`, `TILT_LEFT`, `TILT_RIGHT`, `RAISE`, `LOWER`, `ROTATE_CW`, `ROTATE_CCW`. Mode prompts select among those classes. Do not claim identical physical behavior across models; allow sensitivity adjustment and touch input. Raw samples are dropped after classification.

### Capacity and write strategy

At 40 players, send only compact gesture intents, never sensor frames. Use one local connection per phone, cap candidates (initial target <= 2 events/s/player, configurable after playtesting), aggregate score deltas, and broadcast room-level updates rather than raw event history. Keep a bounded idempotency ledger for the 24-hour recap. Measure performance on a representative Host laptop and Wi-Fi router.

## Project structure (proposed)

```text
src/core/             local session state, room state, clock, hash routing, explicit state store
src/host/             host lobby, game controls, scoreboard and Web Components
src/player/           join, setup, calibration, gameplay, results and Web Components
src/input/            sensor and touch adapters, classifier, gesture contracts
src/shared/           accessible DOM helpers, models, visual cues
vite.config.ts        repository base path and static build configuration
host-runtime/src/     local HTTPS serving, local realtime protocol, authoritative state/scoring, cleanup
host-runtime/data/    local SQLite database and 24-hour cleanup metadata
host-runtime/media/   self-produced MP4 guide videos with embedded soundtracks
firebase/             optional online catalog/account/sync adapters, only if retained
.github/workflows/    optional GitHub Pages download/preview publication workflow
specs/001-.../        requirements, architecture, contracts and task plan
```

## Data flow

1. Host starts the local runtime and creates a room; the laptop issues local host control credentials and a join code/QR.
2. Player phone connects over local Wi-Fi; the laptop validates the join code/capacity and assigns the balanced team.
3. Clients subscribe to narrow local room, own membership, prompt, and score projections; no cloud listener is required.
4. Player explicitly enables sensors or selects touch; calibration is device-local. Gesture intents are timestamped and sequence-numbered locally.
5. Client submits compact intent to the local runtime. It validates and idempotently scores, then publishes the score delta and accepted/rejected reason over the local connection.
6. Host transitions round; clients receive authoritative phase and schedule. Results remain locally available for 24 hours, then cleanup removes session data and guest profiles. Any Firebase sync is optional and occurs only when online.

## Security and privacy plan

- Generate random local session IDs and scoped session credentials at the laptop; do not trust client-supplied role, team, clock, score, or membership. Host account login/provider remains to be reconciled with offline mode.
- Validate all fields, enums, code formats, lengths, numeric bounds, state transition preconditions, event timestamps, prompt IDs, idempotency keys, and per-user/room quotas in the local Host runtime.
- Restrict the local runtime to loopback in development or the selected Wi-Fi IPv4 when TLS is configured; require the Host session token for privileged actions and reject cross-origin HTTP/WebSocket requests.
- Use opaque room codes with server-side collision checks and expiry; throttle join attempts and avoid revealing whether a code exists beyond necessary UX.
- Keep raw accelerometer, gyroscope, and orientation data on-device; exclude from logs, crash reports, event payloads, and support exports. The MVP has no analytics or telemetry.
- Store only minimal local profile and game data; apply the confirmed 24-hour session retention rule. The game collects no ages and has no in-game consent flow; the Host/organizer handles player agreement outside the game. Restrict local media directory to packaged assets; no user-uploaded audio/video in MVP.
- Define local protocol error codes and safe client messages; never expose host credentials, stack traces, or private player records.
- Review any future optional Firebase account sync and rights/ownership for all included MP4 soundtracks before public launch.
- Enforce 24-hour cleanup of local room/player records and guest profiles; no Firebase anonymous identities exist in the offline MVP.

## Validation strategy

The current prototype has been checked with TypeScript compilation and a Vite production build. Previous browser inspection confirmed Host room creation and a guest appearing in the Host roster over WebSocket. These checks do not establish release readiness. Future validation tasks are listed in [tasks.md](tasks.md), including local protocol/state-machine and idempotency checks, 40-player LAN load simulation, clock drift tests, offline-media checks, accessibility review, a secure-origin feasibility spike, and hands-on iOS Safari/Android Chrome testing.

## Delivery sequence

1. Implement and refine local Host room lifecycle, lobby, mode ordering, and balanced team assignment.
2. Deliver player setup, permissions, calibration, touch and sensor classifier.
3. Finish the synchronized round timeline, local media manifest, authoritative scoring and results.
4. Harden reconnect, host process loss, local-network security/certificates, permissions, offline media, privacy cleanup, and device compatibility.
5. Optionally publish an online download/preview through GitHub Pages; release only after music rights and offline readiness gates pass.

## Runtime and compute choice

Use the browser's JavaScript/TypeScript APIs for `devicemotion`, `deviceorientation`, Web Audio, local protocol calls, and DOM rendering. Keep the gesture classifier local and simple. WebAssembly remains unnecessary unless profiling shows a compute-heavy routine misses its target. The key technical gate is secure sensor access from the locally served page, not raw CPU performance.

## Open risks

See [research.md](research.md), the [feature specification index](../README.md), and the open decisions listed in each focused feature spec. Highest risks are secure browser sensor access from a fresh LAN-served page; local certificate setup friction and revocation; Wi-Fi client isolation; host laptop sleep/process failure; beat synchronization under local network jitter; and audio/video rights and packaging.
