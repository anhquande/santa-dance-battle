# Santa Dance Battle Constitution

## 1. Party-first, inclusive play
Every feature must help a mixed-age party understand the game quickly and join in without requiring dance training, special hardware, or a particular phone model. Provide equivalent touch input when motion sensing is unavailable or declined.

## 2. Fair, server-authoritative competition
The server is the authority for room membership, team assignment, round lifecycle, accepted scoring events, score totals, and winners. Clients may report bounded input events; they may not choose their score, team, round clock, or result.

## 3. Privacy by default
Motion data is processed on the player's device and reduced to discrete gesture events before transmission. Do not retain or transmit raw sensor streams, camera, microphone, or precise location data. Explain sensor permission in context and allow play without it.

## 4. Resilient real-time experience
Design around unreliable Wi-Fi, browser suspension, event duplication, reconnects, and clock drift. Player reconnect and idempotent scoring are supported while the Host runtime remains active. A Host process/laptop interruption aborts the match; Host recovery is out of scope.

## 5. Small, inspectable scope
Keep the first release focused on one host-led room, two teams, 10–40 players, 90-second rounds, four modes, and curated licensed music. New social, monetization, ranking, and content authoring features require a separate specification.

## 6. Quality is observable
Define acceptance criteria and measurable performance/accessibility targets before implementation. The MVP has no analytics or telemetry. Validate real iOS Safari and Android Chrome devices as well as deterministic automated scenarios.

## Governance
This constitution governs feature specifications, architecture, contracts, and implementation. When a proposed change conflicts with a principle, update this document and record the reason in the feature plan before implementation. No implementation or deployment is authorized by this specification alone.
