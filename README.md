# Santa Dance Battle

Framework-free TypeScript/Vite party game with a local Windows 11 Host runtime. The current build is an early prototype; sensor compatibility and LAN HTTPS are not release-ready yet.

## Run on the Host laptop

1. Install Node.js 22 or later.
2. Run `npm install` once while Internet is available.
3. Run `npm run build`.
4. Run `npm run host`.
5. Open `http://127.0.0.1:4173` on the Host laptop.

By default the Host binds to loopback only. Phone access over Wi-Fi is deliberately disabled until a trusted certificate is configured. To serve the LAN, set `SDB_TLS_CERT` and `SDB_TLS_KEY` to a certificate/key whose chain and name are trusted by each phone, then run `npm run host`. Do not ask guests to bypass browser certificate warnings or install an unverified root certificate. In PowerShell, set the variables for the current process before starting the host:

```powershell
$env:SDB_TLS_CERT = 'C:\path\to\host-cert.pem'
$env:SDB_TLS_KEY = 'C:\path\to\host-key.pem'
npm run host
```

The certificate provisioning, rotation, local name resolution, and iOS/Android trust flow still require design and physical-device validation. LAN play is not considered ready until those steps are demonstrated safely.

## Local media

Put self-produced MP4 guide videos in `host-runtime/media/`. Each MP4 must contain the round soundtrack. The current prototype does not include bundled videos; a round may therefore run without video until the catalog/manifest UI is implemented.

## Current prototype scope

- Host creation, six-digit room code, local guest join, balanced Red/Blue assignment, ready status, snapshots, and WebSocket room updates.
- Four 90-second rounds with basic scheduled gesture prompts and Audition-inspired judgement/combo scoring.
- Touch gesture buttons and a basic DeviceMotion permission path.
- SQLite recap and event receipts on the Host laptop.

This is not yet a complete or release-ready implementation. Host process recovery is intentionally unsupported. The room state is currently in memory, media manifest selection is incomplete, and automated 40-player, reconnect, accessibility, and real-device validation remains outstanding.
