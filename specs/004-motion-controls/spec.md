# Feature Specification: Motion Controls and Calibration

**Priority**: P1
**Depends on**: [Offline Host](../002-offline-host/spec.md), [Room and Lobby](../003-room-lobby/spec.md)

## User story

As a player, I can opt into phone motion input, calibrate it safely, perform simple prompted gestures, and switch to touch controls if sensors are unavailable or uncomfortable.

## Requirements

- **MC-001**: The browser MUST feature-detect DeviceMotion/Accelerometer, Gyroscope rotation rate, and DeviceOrientation support; absent or denied sensors MUST NOT block play.
- **MC-002**: On iOS Safari, sensor permission MUST be requested directly from a player action that provides transient user activation.
- **MC-003**: The player MUST hold the phone securely in one hand at chest/waist level. Required motions MUST be small and guided; no gesture may require throwing, spinning, or overhead movement.
- **MC-004**: Calibration MUST establish a device-local neutral baseline, show readiness/quality feedback, and avoid uploading or persisting raw samples.
- **MC-005**: Initial gesture vocabulary is `SHAKE`, `TILT_LEFT`, `TILT_RIGHT`, `RAISE`, `LOWER`, `ROTATE_CW`, and `ROTATE_CCW`.
- **MC-006**: Local classification MUST normalize available axes, filter noise, apply thresholds/hysteresis, and emit only a discrete gesture intent to the Host laptop.
- **MC-007**: Touch controls MUST emit the same gesture vocabulary and provide keyboard/screen-reader access and large touch targets.
- **MC-008**: If orientation changes materially, the app MUST request recalibration between rounds and MUST NOT silently change the baseline during a gesture.
- **MC-009**: The secure local HTTPS origin from the Offline Host feature MUST be verified on current/previous iOS Safari and Android Chrome.

## Acceptance criteria

1. **Given** a supported iPhone and ungranted motion permission, **when** the player taps Enable motion, **then** the browser permission prompt appears and denial leaves touch play available.
2. **Given** motion permission is granted, **when** the player completes still calibration, **then** the device-local baseline is set and no raw sample is sent to or stored by the Host.
3. **Given** a player cannot safely hold the phone or sensors are unreliable, **when** they select touch mode, **then** they can submit the same prompted gesture types and receive the same scoring rules.
4. **Given** the phone orientation changes mid-round, **when** the current round ends, **then** the app prompts for recalibration before the next motion round.

## Open decisions

- Sensitivity defaults and calibration duration, to be determined through device playtesting.
- Exact per-gesture thresholds and whether any gesture requires gyroscope/orientation rather than acceleration.
