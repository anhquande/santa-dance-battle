# Feature Specification: Motion Controls and Calibration

**Priority**: P1
**Depends on**: [Offline Host](../002-offline-host/spec.md), [Room and Lobby](../003-room-lobby/spec.md)

## User story

As a player, I can opt into phone motion input, calibrate it safely, perform simple prompted gestures, and switch to touch controls if sensors are unavailable or uncomfortable.

## Requirements

- **MC-001**: The browser MUST feature-detect DeviceMotion/Accelerometer, Gyroscope rotation rate, and DeviceOrientation support; absent or denied sensors MUST NOT block play.
- **MC-002**: On iOS Safari, sensor permission MUST be requested directly from a player action that provides transient user activation.
- **MC-003**: The player MUST hold the phone securely in one hand at chest/waist level. Required motions MUST be small and guided; no gesture may require throwing, spinning, or overhead movement.
- **MC-004**: Calibration MUST establish a device-local neutral baseline from at least 1.8 seconds of still sensor readings, require enough recent orientation and motion samples, and reject calibration when beta/gamma jitter exceeds 8 degrees. It MUST show progress/readiness or a clear fallback error. Raw calibration samples MUST be discarded after the baseline is calculated and MUST NOT be uploaded or persisted.
- **MC-005**: Initial gesture vocabulary is `SHAKE`, `TILT_LEFT`, `TILT_RIGHT`, `RAISE`, `LOWER`, `ROTATE_CW`, and `ROTATE_CCW`.
- **MC-006**: Local classification MUST normalize available orientation angles across the ±180/360 degree boundary, smooth tilt values, apply gesture thresholds with return-to-neutral hysteresis and a 650 ms minimum separation, and emit only a discrete gesture intent to the Host laptop. Prototype thresholds are provisional: tilt 16 degrees, raise/lower 20 degrees, rotation 32 degrees or 150 degrees/second, and shake delta 2.2 m/s² with linear acceleration or 3.5 m/s² when only gravity-inclusive acceleration is available.
- **MC-007**: Touch controls MUST emit the same gesture vocabulary and provide keyboard/screen-reader access and large touch targets.
- **MC-008**: If orientation changes materially, the app MUST request recalibration between rounds and MUST NOT silently change the baseline during a gesture.
- **MC-009**: The secure local HTTPS origin from the Offline Host feature MUST be verified on current/previous iOS Safari and Android Chrome.

## Acceptance criteria

1. **Given** a supported iPhone and ungranted motion permission, **when** the player taps Enable motion, **then** the browser permission prompt appears and denial leaves touch play available.
2. **Given** motion permission is granted, **when** the player completes still calibration, **then** the device-local baseline is set and no raw sample is sent to or stored by the Host.
3. **Given** a player cannot safely hold the phone or sensors are unreliable, **when** they select touch mode, **then** they can submit the same prompted gesture types and receive the same scoring rules.
4. **Given** the phone orientation changes mid-round, **when** the current round ends, **then** the app prompts for recalibration before the next motion round.

## Open decisions

- Sensitivity and the provisional thresholds above require playtesting on physical phone models. Orientation is required for tilt/raise/lower; gyroscope rotation rate is preferred for rotation with orientation-angle fallback. Shake uses linear acceleration when available and gravity-inclusive magnitude change as fallback.
