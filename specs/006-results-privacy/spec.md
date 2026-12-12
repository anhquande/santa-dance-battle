# Feature Specification: Results, Privacy, and Quality

**Priority**: P1 cross-cutting
**Applies to**: all Santa Dance Battle features

## User story

As a party host or player, I can see the final team result for a short recap window, while sensor and session data are minimized and removed promptly.

## Requirements

- **RP-001**: Completed-match results MUST remain available to local room members for 24 hours, then local room membership, player scores, round data, receipts, results, and guest profiles MUST be deleted.
- **RP-002**: The MVP MUST NOT store persistent player leaderboards or long-term player score histories.
- **RP-003**: The MVP MUST NOT include analytics or telemetry. Raw accelerometer, gyroscope, and orientation samples MUST remain in phone memory only and MUST NOT enter local persistence, logs, crash reports, or optional cloud sync.
- **RP-004**: The Host laptop MUST own local session data and cleanup. Host app/media and any separate Host operator account are not deleted by match cleanup.
- **RP-005**: The offline match MUST continue without WAN; optional Firebase/online sync cannot block play or result recap.
- **RP-006**: Essential actions MUST support keyboard and screen readers; controls MUST have at least 44 CSS px targets, high contrast, text beat cues, and team labels/icons beyond color.
- **RP-007**: Reduced-motion display, muted audio, sensor-denied state, and touch-only play MUST remain usable.
- **RP-008**: Security MUST separate Host and Player capabilities, validate local requests server-side, rate-limit joins/events, and avoid exposing session tokens or private records.
- **RP-009**: Target current and previous major iOS Safari and Android Chrome versions at release, verified on real devices, including local HTTPS trust, sensor permission, audio/video, background/resume, and reconnect.
- **RP-010**: The game MUST NOT collect player age or implement an in-game consent workflow. The Host/organizer is responsible for handling player agreement outside the game before play. The game MUST NOT implement analytics. Resolve the local-network threat model and certificate setup/removal UX before release.

## Acceptance criteria

1. **Given** a match completed at time T, **when** T+24 hours passes, **then** local room/player session data and guest profiles are deleted and no leaderboard remains.
2. **Given** a raw sensor sample is processed, **when** the player makes a move, **then** only a normalized gesture intent can leave the phone.
3. **Given** a player denies sensors, mutes audio, uses reduced motion, or uses assistive technology, **when** they play, **then** they can still understand prompts and complete essential actions.
4. **Given** the WAN is unavailable, **when** the Host runs the match, **then** the game makes no Internet request and completes its rounds/results over local Wi-Fi.

## Open decisions

- Local TLS trust provisioning, renewal, and removal process.
- Local Host authorization method.
