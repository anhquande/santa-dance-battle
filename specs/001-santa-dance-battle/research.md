# Research Notes and Decisions

Research snapshot: 2026-12-12. Verify browser compatibility, certificate behavior and rights at implementation/release.

## Repository and Spec Kit workflow

- Local checkout has only `.git`; no source, README, stack, Firebase project, tests, or prior Spec Kit artifacts were present. GitHub metadata showed an empty public repository.
- No `specify` executable or existing project workflow was available in the checkout. The specification work followed the official Spec Kit clarify pattern manually: scan for underspecified requirements, ask up to five high-impact questions one at a time, append accepted answers to the feature spec, and re-check the requirements checklist. No implementation step was run.
- The user has now added a hard offline gameplay requirement and chose the Host laptop to serve a fresh app over local Wi-Fi. This supersedes the earlier Firebase-first live-game architecture.

## Technology direction

- Frontend: framework-free TypeScript + Vite, using browser APIs/DOM or Web Components. This yields static assets that can be served by the Host laptop and can optionally be published on GitHub Pages as a separate online download/preview.
- Offline runtime: proposed Node.js service on the Windows 11 Host laptop serves HTTPS app assets, local MP4 guide videos and a local WebSocket/HTTPS protocol. It owns room state, identity, clock, prompts, scoring and 24-hour recap cleanup. Embedded SQLite is proposed for recap persistence; active-match recovery after Host interruption is explicitly out of scope.
- Firebase Auth, Realtime Database, Cloud Functions, and Storage are not available as live-game authorities without Internet. They may be removed or retained for optional online catalog distribution/sync, but must not be required during the match.
- WebAssembly is not selected. The gesture classifier is modest filtering/threshold logic; WebAssembly will be reconsidered only if profiling shows a compute-bound routine misses target-device latency.
- GitHub Pages is static hosting; it cannot run the local Host server. It is not in the live offline path.

## Critical browser security constraint

- MDN documents that secure contexts include HTTPS and loopback origins such as `localhost`; a plain HTTP page from an ordinary LAN IP (e.g. `http://192.168.x.x`) is not presumed secure. Device motion/orientation APIs require a secure context in supported browsers, and iOS permission request APIs require transient user activation.
- The user accepted one-time trusted HTTPS setup for the laptop's local origin. This is a product choice, not yet a completed technical design. The exact certificate/trust provisioning, rotation, removal, and local hostname/IP strategy remain open.
- Do not tell guests to bypass browser certificate warnings or blindly install an unverified root certificate. Evaluate a trusted certificate chain and give guests a clear verification/removal flow. If a browser cannot securely access the local origin, touch input remains available.
- Local-network access may also trigger browser permission/security checks, and Safari/Chrome behavior can differ. Validate the complete fresh-page → local HTTPS → motion permission flow on physical current/previous iOS Safari and Android Chrome.

## Offline behavior and Firebase implications

- Firebase Realtime Database's web SDK can manage server interactions while a connection is offline, but its web APIs do not persist data offline outside the current session. That is not equivalent to a laptop-hosted room server, server-authoritative scoring, or fresh app delivery with no Internet.
- Firebase callable Cloud Functions are HTTPS cloud calls. They cannot be the active authority when WAN connectivity is absent. Firebase Storage and GitHub Pages also cannot deliver assets during an internet outage unless already cached; the confirmed requirement is that the laptop itself serves a fresh app and media locally.
- The active match therefore needs a local Host runtime and local guest/session identities. The earlier decision “Host account + Firebase anonymous players” is historical for the online proposal; local Host authorization and whether Firebase is kept outside gameplay remain product decisions. Player reconnect is supported only while the Host runtime remains active; Host interruption aborts the match.
- A local Wi-Fi router/hotspot must keep clients connected and allow peer/client traffic. Internet disconnection is separate from loss of the LAN; if the laptop/AP fails, the host may need to restart and players reconnect.

## Motion input and game content

- Process raw accelerometer, rotation-rate, and orientation data on each phone. Emit only discrete gesture intents to the local Host server; never send raw sensor streams.
- Motion data differs by hardware and browser. Keep the classifier deterministic and calibration local; touch remains equivalent fallback. The MVP has no analytics/telemetry and does not collect ages or handle consent in-game; the organizer handles player agreement outside the game.
- Dance-guide videos are self-produced MP4 files stored locally; each MP4 contains the round soundtrack and is indexed in a guide-video manifest (category, BPM, beat offset, duration, rights/ownership reference and restrictions). Rights for embedded music remain a release gate; player media uploads are out of scope.

## Sources

- [GitHub Spec Kit quickstart](https://github.com/github/spec-kit/blob/main/docs/quickstart.md) — full path and clarification before planning.
- [Spec Kit clarify workflow](https://github.com/github/spec-kit/blob/main/templates/commands/clarify.md) — targeted ambiguity questions integrated into the spec.
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) — static build publishing; not local server execution.
- [MDN Secure Contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) — HTTPS/loopback trust rules and secure-context feature gate.
- [MDN Local Network Access](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Local_network_access) — local-network requests and secure-context/permission requirements.
- [MDN DeviceMotionEvent](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent) and [requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) — motion data, secure context and transient activation.
- [Firebase Realtime Database web read/write](https://firebase.google.com/docs/database/web/read-and-write) — web SDK connection/offline behavior and lack of persistence outside a session.
- [Firebase callable functions](https://firebase.google.com/docs/functions/callable) — HTTPS callable cloud-function contract.
- [MDN WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly) and [concepts](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts) — Wasm complements JavaScript and browser Web APIs.
