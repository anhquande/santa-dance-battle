# Future Implementation Tasks: Santa Dance Battle

**Status**: Ready for implementation (Sẵn sàng triển khai). The tasks below are implementation work and remain incomplete until checked off with evidence.

## Phase 0 — Resolve decisions and readiness

- [x] T001 Record MVP product defaults: Host browser session token; scoring v1 timing windows/points/combo; alternating Team Battle prompts; self-produced MP4 soundtrack; automatic balancing with no manual team reassignment; English UI; Firebase deferred; GitHub Pages preview/download only. Certificate lifecycle is tracked separately in T011.
- [ ] T002 Confirm 2–40-player Wi-Fi event-rate budget, Windows 11 Host laptop profile, LAN topology/client-isolation expectations, response/sync SLO measurement, and local data policy.
- [ ] T003 Package self-produced guide videos as local MP4 files with embedded soundtrack and beat metadata; verify the organizer's music/video rights before public distribution or playback where required.
- [ ] T004 Define threat model, local-network trust, player-agreement responsibility outside the game, no-analytics policy, and whether the app may require local certificates or a separate player app.

## Phase 1 — Local app and Host runtime foundation

- [ ] T005 Bootstrap framework-free TypeScript + Vite player/host app and local static build; define explicit UI state store/Web Component conventions and local development workflow.
- [ ] T006 Package a local Node.js Host runtime for Windows 11 that serves the fresh app, local media, and local HTTPS/WebSocket endpoints without WAN access.
- [ ] T007 Define versioned local protocol schemas/enums for host/player commands, room/round snapshots, prompts, gesture events, results, errors and local session tokens using `contracts.md`.
- [ ] T008 Define embedded SQLite schema and transaction/idempotency behavior matching `data-model.md`; persist the 24-hour recap but do not support active-match recovery after Host interruption.
- [ ] T009 Define local approved media directory, rights manifest and startup validation; prohibit user media uploads in MVP.
- [ ] T010 Implement local Host control authorization and random player guest sessions; keep optional Firebase identity/catalog sync out of the active-match path.
- [ ] T011 Complete secure-origin spike: decide one-time trusted HTTPS setup, certificate rotation/removal and host naming/discovery; prove sensor permission in current and previous iOS Safari and Android Chrome.

## Phase 2 — Local room and lobby vertical slice

- [ ] T012 Implement local `host.createRoom`, opaque code allocation, collision retry, idle-room expiry, host-session authorization and QR join URL.
- [ ] T013 Implement local `player.joinRoom`, code validation, capacity checks, reconnect tokens, balanced team assignment and transactional room revision.
- [ ] T014 Implement Host laptop lobby for QR/code, roster, readiness, team counts, connection status and start validation.
- [ ] T015 Implement phone join/name/readiness flow, accessible errors, responsive layout and team identity labels beyond color.
- [ ] T016 Implement player presence/reconnect after Wi-Fi interruption while the Host runtime remains active; if Host process/laptop is interrupted, abort the match and require a new room.

## Phase 3 — Input and device setup

- [ ] T017 Implement feature-detected sensor capability and explicit permission flow triggered by player action on the trusted local HTTPS origin.
- [ ] T018 Implement device-local calibration, safe phone-hold guidance (securely at chest/waist level), neutral baseline, sensitivity/quality feedback, orientation-change detection and re-calibration between rounds.
- [ ] T019 Implement a local gesture classifier for small guided shake, left/right tilt, raise/lower and rotate motions with thresholds and debouncing; do not require throwing, spinning or overhead gestures.
- [ ] T020 Implement touch input mapped to the same gesture enum for players who cannot safely hold/move a phone or cannot grant motion permission, with keyboard/screen-reader actions and 44 CSS px targets.
- [ ] T021 Validate certificate trust, local-network permission, sensor permission denial/revocation, missing axes, background/foreground, landscape/portrait and fallback paths on physical supported devices.

## Phase 4 — Offline round engine, synchronization and scoring

- [ ] T022 Implement local track manifest validation and rights-aware asset selection from approved laptop media paths.
- [ ] T023 Implement authoritative local round state machine and host commands for start, pause, resume, end and advance with room revision checks.
- [ ] T024 Implement laptop clock offset estimation, shared countdown, local MP4 audio/video scheduling from the video's embedded soundtrack, visual beat cues, autoplay recovery and resume resynchronization.
- [ ] T025 Finalize Audition-inspired `PERFECT`/`GREAT`/`COOL`/`BAD`/`MISS` timing windows, points, combo/multiplier and Team Battle/Final Battle rules; encode scoring version before implementation. Match winner is highest cumulative team total; equal totals are a draw.
- [ ] T026 Implement local gesture validation, idempotency receipts, per-session/room rate limits, accepted/rejected reason, score aggregation and cleanup.
- [ ] T027 Implement four mode prompt schedules and deterministic 90-second result publication: higher cumulative team score wins; equal totals publish `DRAW`.
- [ ] T028 Implement player feedback, score convergence, team scoreboard, Host timer/mode controls, local media playback and terminal results/replay flow.

## Phase 5 — Offline reliability, privacy and quality gate

- [ ] T029 Verify raw sensor samples never enter local persistence or logs; verify no analytics/telemetry is present and complete the data deletion review.
- [ ] T030 Validate local protocol authorization, host-token separation, allowed LAN interface, file/media isolation, replay/stale revision handling, invalid phases, oversized payload, rate abuse and cross-room access.
- [ ] T031 Run 40-player load and Wi-Fi jitter tests with WAN physically disconnected; measure latency, clock skew, local fanout, disk writes and Host CPU/memory.
- [ ] T032 Validate accessibility, keyboard/screen reader use, contrast, reduced motion, muted audio and visual-only beat prompts.
- [ ] T033 Execute real-device matrix: current/previous iOS Safari and Android Chrome, local certificate provisioning/removal, small/large screens, sensor permission states, audio/video, sleep/resume and Wi-Fi loss/reconnect.
- [ ] T034 Establish minimal local diagnostics, Host-interruption/abort instructions, and 24-hour local cleanup schedule without WAN telemetry.
- [ ] T035 Release-readiness review for content rights/ownership, organizer-handled agreement outside the game, accessibility, LAN security, certificate trust, offline packaging and operational gates before any deployment.
- [ ] T036 Optionally publish a separate online download/preview through GitHub Pages; verify the local Host app and match do not depend on Pages being reachable.
- [ ] T037 (Conditional) If profiling on supported phones shows gesture classification or signal processing misses the responsiveness target, benchmark a focused WebAssembly implementation against optimized TypeScript including module startup and JS/Wasm data-transfer overhead; adopt it only if end-to-end results improve.
- [ ] T038 Implement and verify local scheduled cleanup that removes completed room/player data and guest profiles exactly 24 hours after match completion; preserve the Host app/media and do not write a persistent leaderboard.

## Suggested milestones

1. **M0 Decisions signed**: T001–T004 and the secure-origin decision T011 complete.
2. **M1 Local lobby works**: T005–T016 complete; room, teams and reconnect work with WAN disconnected.
3. **M2 Input works**: T017–T021 complete; motion and touch paths validated on supported phones.
4. **M3 Playable offline game**: T022–T028 complete for all modes and 90-second rounds using local media.
5. **M4 Release candidate**: T029–T035 and T038 complete with no unresolved critical security, licensing, sensor, or offline risks. T036 is optional; T037 is conditional.

## Prototype progress (not release validation)

Implemented in the repository: framework-free TypeScript/Vite UI; local Node Host room creation and guest join; six-digit join code and QR; balanced teams and ready state; WebSocket snapshots, 30-second player reconnect window, presence updates and slot expiry; 60-minute idle-room expiry; Host-selected ordering for the first three modes with Final Battle fixed last; 90-second rounds; basic sensor permission/classification and touch gestures; versioned Audition-inspired scoring defaults; local MP4 selection/playback with byte-range serving; local SQLite recap storage and cleanup timer.

Still incomplete or unvalidated: trusted LAN HTTPS/certificate workflow; media manifest/beat metadata and bundled video files; reliable shared beat/audio scheduling; robust calibration and device behavior; Host state/data model parity; verified 24-hour deletion of all player/session data; 40-player load/security/accessibility review; and physical iOS Safari/Android Chrome validation. The prototype's build passes TypeScript and Vite production compilation, but this is not acceptance evidence for these tasks.
