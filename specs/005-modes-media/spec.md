# Feature Specification: Dance Modes, Music, and Host Video

**Priority**: P1
**Depends on**: [Offline Host](../002-offline-host/spec.md), [Room and Lobby](../003-room-lobby/spec.md), [Motion Controls](../004-motion-controls/spec.md)

## User stories

- As a host, I can run a varied match across four dance modes and finish with Final Battle.
- As a player, I can follow simple beat/gesture prompts while the Host laptop displays the corresponding dance video.

## Requirements

- **MM-001**: Every gameplay round MUST last 90 seconds, with authoritative start/end time assigned by the Host laptop.
- **MM-002**: The game MUST include Rhythm Dance, Crazy Dance, Team Battle, and Final Battle.
- **MM-003**: Rhythm Dance, Crazy Dance, and Team Battle MUST occur in Host-configured order; Final Battle MUST be last. The Host may reorder the first three while in the lobby.
- **MM-004**: Each player gesture MUST receive an Audition-inspired timing judgement: `PERFECT`, `GREAT`, `COOL`, `BAD`, or `MISS`, ordered from best to worst. Judgements award points by a versioned scoring table. The game MUST track consecutive-judgement combos and apply configured combo bonuses/multipliers. The Host runtime MUST aggregate accepted points for each team across every round. The team with the higher cumulative total wins; equal totals MUST produce a draw.
- **MM-005**: Judgement windows MUST be determined from the authoritative prompt/beat time and Host clock. A gesture outside the valid window or no gesture MUST be judged `MISS`; duplicated, stale, or invalid gestures MUST NOT score. Prototype scoring version 1 uses PERFECT ≤55 ms/100 points, GREAT ≤110 ms/70 points, COOL ≤180 ms/40 points, BAD ≤260 ms/10 points, otherwise MISS/0 points. BAD/MISS resets combo; each 10 consecutive non-BAD judgements add a 0.1 multiplier. The scoring version is sent with room state and must remain fixed for a match. These are playtest defaults, not audited parity with the Audition game.
- **MM-006**: The game MUST provide a curated catalog spanning Christmas, Pop, Funk, Disco, and Electronic music. Each self-produced MP4 guide video MUST contain its own audio soundtrack; the video soundtrack is the round's audio source and MUST NOT be duplicated by a separately playing music track. Each catalog entry MUST identify category, BPM, beat offset, duration, and video asset.
- **MM-007**: Self-produced MP4 guide videos and their embedded soundtracks MUST be stored on the Host laptop before offline play. The game catalog MUST record the organizer's rights/ownership reference and any territory/context restrictions for each soundtrack before distribution or playback where required.
- **MM-008**: Guide videos MUST be self-produced MP4 files stored on the Host laptop. The Host laptop MUST play the selected Just Dance-style guide video locally and synchronize it with the shared round schedule, music, and prompts.
- **MM-009**: Player phones MUST receive compact prompt/timing data, not a video stream; they show gesture cue, round timer, judgement feedback, combo, and score.
- **MM-010**: Audio/video autoplay restrictions MUST have a tap-to-enable path and visual beat cues. If an asset fails before start, the Host can choose an approved fallback or cancel the round.
- **MM-011**: No user-uploaded audio/video is in the MVP. The self-produced MP4 catalog is supplied with the Host installation/content package.

## Acceptance criteria

1. **Given** all four modes are available, **when** a match starts, **then** the first three run in the configured order and Final Battle runs last.
2. **Given** the Host selects an approved local track/video, **when** the 90-second round begins, **then** the Host display starts the video and the laptop clock publishes matching prompts to players.
3. **Given** a local MP4 cannot load or lacks a valid guide-video manifest, **when** the Host prepares a round, **then** the invalid asset is not selected and the Host sees a clear fallback/cancel option.
4. **Given** all rounds finish, **when** the result is finalized, **then** the team with more cumulative points wins and equal totals are shown as a draw.

## Open decisions

- Gesture prompt cadence/content and the final balance review of scoring defaults; Team Battle prompts alternate Red and Blue in the prototype.
- Actual soundtrack/catalog content, beat metadata, and rights/ownership documentation for each self-produced MP4 soundtrack.
