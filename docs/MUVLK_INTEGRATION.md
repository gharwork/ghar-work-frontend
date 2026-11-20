# GharWork / Muvlk real integration

Current behavior and activation instructions are in [CHAT_ACTIVATION.md](CHAT_ACTIVATION.md).
The November 18 update adds booking chat links, completed-booking follow-up,
new-session recovery after a long absence, backend SDK API-key support and stricter
ciphertext validation. Retention remains 30 days. The runner uses the actual
Muvlk folder and separate backend directly. Earlier source refs and the terminal
booking/read-only policy described below are historical November 6 evidence.

Implemented and tested locally on November 6, 2026. Production has not been
deployed, migrated, or modified. Real messaging is the default Messages screen;
`VITE_CHAT_MODE=preview` explicitly selects the preserved demonstration UI.
An unconfigured backend shows an unavailable state, never sample messages.

## Source versions and working copies

- Frontend `develop`: `791d25e7547f4a241da32a36d14d069bab608504` was already
  current with GitHub. Existing uncommitted UI changes were preserved.
- Backend latest GitHub `develop`:
  `276b5c4f0e1f1a490192772defa436b873c3f532`.
  The implementation is applied in `D:/ghar-work-backend`, branch
  `integration/muvlk-chat`, based on that commit. Nothing is committed or pushed.
- `integration/backend` is an ignored test mirror of the separate backend and isolated
  test configuration used by this frontend's local integration harness.
- Muvlk GitHub `main`: `99e417448366de0002fec5b2ebd747fb21a5ad9b`, fetched through
  the existing authorized checkout at `D:/Chatting Website`.
  Anonymous GitHub returned 404; authenticated Git fetch succeeded.

The SDK is private `@muvlk/sdk` 0.2.0, not an assumed public npm dependency.
`public/vendor/muvlk/manifest.json` pins source and SHA-256 build digests.
The standalone browser module and adjacent media worker are bundled from the
authorized source, including its shared native transport and media cryptography.
Normal `npm ci` / `npm run build` does not need access to that private repository.

## Implemented behavior

- Existing GharWork JWT sign-in, refresh and role/profile routing remain intact.
- Conversations are derived from actual booking participants. Only customers
  and workers in the booking can enroll; admin status grants no chat membership.
- `IN_PROGRESS` and `CANCEL_REQUESTED` bookings allow communication. `DONE` and
  `CANCELLED` allow enrolled participants to read retained history, not send.
  Pending bookings do not create chat authorization.
- Database-backed booking-to-session mapping, immutable approved public keys,
  exact browser origin checks, short-lived device grants and fresh registry reads.
- Encrypted text, replies, emoji and plain-text fare/location/time suggestions.
  Suggestions do not change price snapshots, bookings, schedules or payments.
- Encrypted device vault create/unlock/lock. A separate passphrase never leaves
  the browser. Reload restores the same device keys; failure never replaces keys.
- Sender-side encrypted persistence: **both sender and recipient copies** are
  saved through GharWork's authenticated backend into its database.
- Receiver offline: once both devices have enrolled, the sender saves encrypted
  text without a live peer. The receiver retrieves and decrypts it on return.
- Hybrid encrypted local outbox preserves failed database uploads across reload.
  Retries use the same message IDs/ciphertext; duplicates do not create rows or
  duplicate displayed messages. Conflicting ciphertext under an existing ID fails.
- Local history cache, bounded synchronization, older-history pagination,
  server-side signed insertion-order cursors, separate delivery/read/storage states.
- Live typing/read controls and actual peer connectivity. No fake online status.
- Encrypted attachments up to the SDK's **8 MiB** limit, receiver approval,
  progress/cancel, integrity-checked download, and temporary download URL cleanup.
- Encrypted audio/video calls with incoming accept/decline, actual local/remote
  media, mute, camera enable/disable and end. No plaintext media fallback.
- Existing GharWork shell, colors, typography, composer and responsive
  inbox/thread/details layout are reused. Main copy supports English/Urdu.

## Exact Muvlk contracts used

Control authority, server-to-server only:

| Method | Muvlk path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/integration/sessions` | Create mapped session; verified `Idempotency-Key` reconciles retries |
| GET | `/api/v1/integration/sessions/{sessionId}` | Retrieve authoritative public device registry |
| POST | `/api/v1/integration/sessions/{sessionId}/participants` | Approve keys / issue or replace scoped device grant |
| DELETE | `/api/v1/integration/sessions/{sessionId}` | Invalidate session after terminal booking/account changes |

Headers: `Authorization: Bearer <application secret>` and
`X-Muvlk-Application: <app ID>`. The backend unwraps `{success,data}`.
The WebSocket endpoint is exactly `wss://muvlk.onrender.com/v1` (loopback WS in
tests). No tokens are placed in URLs. There is no invented Muvlk message REST API.

Public SDK methods:

- `DeviceVault.create`, `DeviceVault.unlock`, `vault.lock`, `vault.onLock`,
  `vault.identity.signProof`, `vault.identity`, `vault.pins`.
- `new MuvlkClient`, `connect/reconnect`, `destroy`, `participants`,
  `connectedPeerIds`, `on`, `sendText` and send/persistence receipts.
- `history.sync`, `history.load`, `history.saveOfflineText`.
- `interactions.typing/read`.
- `attachments.send/accept/cancel/createDownload` and download `revoke`.
- `media.call/accept/reject/mute/camera/end` and media events.

The custom authenticated storage adapter implements documented
`EncryptedMessageStorageAdapter` **version 2**, with
`HistoryAuthorizationV1` / `HistoryEnvelopeV1`. Python/Django implements this
published storage ownership contract; it does not import the separate optional
Node PostgreSQL/MongoDB package or mix its SQL/cursor schema with GharWork's.

Normative source references at the pinned Muvlk commit:
`packages/sdk/src/{types,storageTypes,httpStorage,historyEnvelope}.ts`,
`packages/sdk/docs/{STORAGE_ADAPTER,PHASE4,DEVICE_VAULT,KEY_RECOVERY}.md`,
`docs/{DEVELOPER_API_REFERENCE,DEVELOPER_QUICKSTART,DEVELOPER_SECURITY_GUIDE}.md`.

## GharWork backend routes and database ownership

These are new **GharWork** routes, all under `/api/v1/chat/`, using existing JWT
authentication and the existing success/error envelope:

| Method | GharWork path | Purpose |
| --- | --- | --- |
| GET | `bootstrap/?after=<booking ID>` | Own booking conversations and public SDK config |
| POST | `bookings/{id}/authorize/` | Check booking and enroll the caller's device |
| GET | `bookings/{id}/sessions/{sessionId}/` | Recheck membership and mapped registry |
| POST | `bookings/{id}/history/challenge/` | Single-use device-proof challenge |
| POST | `bookings/{id}/history/authorize/` | Verify Ed25519 proof and issue a scoped history token |
| POST | `bookings/{id}/history/save/` | Atomically save encrypted sender/recipient copies |
| POST | `bookings/{id}/history/list/` | Read only the caller's device copies |
| POST | `bookings/{id}/history/delete/` | Delete only the caller's device copies |

Storage requests require both the GharWork bearer session and `X-Muvlk-History`.
App/account/booking/device permissions come from server records, not submitted
claims. History capabilities are separately scoped, hashed in the database and
expire after two minutes. Device challenges expire after 30 seconds and are
single-use. Every operation rechecks current booking, account and device state.

Migration `apps/chat/migrations/0001_initial.py` creates:

- Conversation: unique booking mapping.
- Enrollment: one approved device per account per booking; no silent key changes.
- Session: historical public key registries and durable pending invalidation.
- DeviceAccess: hashed challenge/history capability metadata.
- Ciphertext: encrypted envelopes, recipient account/device, unique message ID,
  retention and insertion sequence. **No plaintext message/file/key columns.**

PostgreSQL production uses the backend's existing database/schema configuration.
Writes serialize on booking/conversation rows; the two copies are atomic.
Each conversation is bounded to 10,000 envelopes / 32 MiB. Default retention is
30 days and is configurable. Run `python manage.py chat_maintenance` regularly to
prune expired rows, retire no-longer-needed registries and retry failed remote
invalidations. The command must use the same normal production settings/env.

## Verified limits and unfinished capabilities

These distinguish SDK limitations from GharWork features not yet exposed:

- A receiver must enroll once before an encrypted message can target its public
  keys. Text does not require simultaneous presence **after that enrollment**.
- The direct SDK has no automatic multi-device history-key distribution. This
  integration deliberately supports one enrolled device/account/booking. Merely
  signing into a new browser cannot decrypt another device's copies.
- Original vault reload/unlock works. SDK encrypted backup export/import exists,
  but a GharWork recovery approval/pin-change workflow is not implemented here.
  Do not clear browser site data or auto-reset keys as an unlock workaround.
- SDK attachments are live-only: no database file persistence, offline transfer,
  resume, or permanent file library. Downloaded files remain with the user.
- Calls/files require both clients to open the same conversation. Background
  incoming calls, OS push notifications, durable call logs and recording are not
  implemented. Switching conversations/navigation closes its active transport.
- Typing and read events are live session controls. Edits/reactions/deletes are
  available in the SDK but are not exposed here because those controls do not
  rewrite encrypted stored history. Durable receipt/notification feeds are not
  claimed. Demo pin/archive/sample-offer actions do not mutate live records.
- Grants last at most 600 seconds by the supported API. Refresh reconnects and
  closes SDK channels/calls/transfers; this implementation refreshes 30 seconds
  before expiry. Seamless grant renewal / uninterrupted long calls needs an
  additional provider contract, not a fabricated endpoint.
- The SDK's direct text encryption is authenticated static Curve25519 boxes,
  not the standard-room V3 post-quantum protocol. It does not provide forward
  secrecy. The GharWork frontend remains trusted with plaintext/unlocked keys.
- Local tests use SQLite and synthetic camera/microphone sources. They do not
  establish PostgreSQL concurrency under production traffic, real phone media,
  Safari/Firefox compatibility or internet NAT/TURN connectivity.

## Reproducible local verification

Final verification:

| Check | Result |
| --- | --- |
| Production Vite build | Passed; real Messages module and adjacent SDK worker included |
| Existing frontend API tests | 27 passed |
| Latest backend tests, including chat authorization/storage | 55 passed |
| Backend migration consistency | No missing migrations |
| Existing mocked application browser scenarios | 20 passed |
| Preserved preview chat scenarios | 12 passed |
| Real local Muvlk / GharWork two-client scenarios | 12 passed |
| Actual backend vs tested portable backend | 18 integration files match exactly |

Real-browser report:
`artifacts/muvlk/run-1793950580085/results.json`. That run verifies initial
authorization outage recovery, two authenticated devices, encrypted text/read
acknowledgment, ciphertext-only database rows, reload/deduplication, offline
receiver retrieval, approved file download bytes, database outage/outbox recovery,
decoded encrypted video/mute/camera/end, reconnect, outsider rejection, mobile
layout and lock/wrong-passphrase recovery. It uses no production credentials.

Legacy reports: `artifacts/ui/final-integration-browser-results.json` and
`artifacts/ui/chat-browser-results.json`. Screenshots accompany the reports.

The included browser runner starts and stops an isolated Django database/API,
Vite frontend and real Muvlk signaling process. It seeds synthetic users and a
real booking and signs real GharWork JWTs. It never sends real OTPs or modifies
Muvlk production. A storage outage is deliberately injected at the browser
request boundary; other chat/authorization/storage calls hit the real local API.

```powershell
# Clone/update the separate backend first; the mirror is not committed here.
npm run prepare:backend-tests
# From D:/Ghar.work; use any suitable Python environment in CHAT_TEST_PYTHON.
& artifacts/muvlk/venv/Scripts/python.exe -m pip install -r integration/backend/requirements.txt
npm.cmd run build
npm.cmd test
npm.cmd run test:chat:live

# Backend: run from integration/backend.
& ../../artifacts/muvlk/venv/Scripts/python.exe manage.py test apps --settings=config.chat_test_settings --noinput
& ../../artifacts/muvlk/venv/Scripts/python.exe manage.py makemigrations --check --dry-run --settings=config.chat_test_settings
```

Browser runner overrides: `MUVLK_SOURCE` (authorized source root containing
`services/signaling-server`), `MUVLK_NODE_MODULES` (its installed dependencies),
`CHAT_TEST_PYTHON`, `QA_PLAYWRIGHT_MODULE` (absolute module file),
`QA_BROWSER_PATH`. Defaults use the available local runtime paths.
The runner reserves loopback ports 5188/5189/5190. Test settings and synthetic
seed tooling must not be deployed as authentication endpoints.

To rebuild vendor artifacts, install the private SDK's pinned dependencies in
an authorized Muvlk source checkout and set `MUVLK_SOURCE`,
`MUVLK_DEPENDENCIES`, `MUVLK_REVISION`, then run `npm run build:muvlk`.
Keep SDK and root native transport/crypto source layout intact.

Legacy regression browser scripts use a separate Vite server on 5187 with
`VITE_CHAT_MODE=preview`; they deliberately mock the existing backend. Their
`QA_PLAYWRIGHT_MODULE` is an import URL on Windows. Live tests use the real mode.

## Exact production requirements

1. Obtain an **operator-registered integration application ID and application
   secret**, with session create/read/end and participant-authorize permissions,
   on the control authority serving `muvlk.onrender.com`. A developer-console
   room API key is a different product contract. Confirm this deployed authority
   supports the pinned direct SDK/Phase 4 contracts.
2. Configure the backend variables in `.env.chat.example` through its server
   secret manager. Set `MUVLK_ENABLED=True` only with a configured application.
   Never put the secret in any `VITE_` variable, repository or browser code.
3. Register exact frontend origin(s) with the Muvlk application and existing
   Django CORS. The browser history transport also needs `X-Muvlk-History`.
4. Apply the included migrations to the intended GharWork PostgreSQL schema
   using its normal migration procedure. Keep a stable Django signing secret for
   history cursors; configure backups, retention and scheduled maintenance.
5. Provide tested STUN/authenticated TURN `iceServers` via backend configuration,
   with short-lived scoped TURN credentials. Relay-only mode fails closed without
   authenticated TURN. SDK automatic TURN credential fetching is not supplied.
6. Serve the two vendor JS files together over HTTPS. Allow the same-origin
   media worker and signaling connection under the deployed CSP; verify browser
   media-transform support and user camera/microphone permissions.
7. Deploy frontend/backend changes only after separate approval, then run an
   authorized staging test with two real devices/networks against PostgreSQL,
   including receiver-offline persistence, restart/reconnect and revocation.

Provider credentials, production database migrations, deployment and public
network acceptance remain pending. No production secrets were needed for the
completed independent local integration work.

## Files changed in this integration

Frontend: `src/AppScreen.jsx`, `src/api.js`, `src/chatModel.js`,
`src/ChatComposer.jsx`, `src/ChatMessages.jsx`; new `src/muvlkChat.js`,
`src/LiveChatScreen.jsx`, `src/live-chat.css`; `public/vendor/muvlk/*`;
`.env.example`, `.gitignore`, `package.json`, `README.md`,
`docs/MESSAGES_UI.md` and this handoff.

Backend: new `apps/chat/` models, services, control client, views/routes,
revocation signals, migration, maintenance command and tests; changes to
`config/settings.py`, `config/urls.py`, `requirements.txt`; `.env.chat.example`.
Production backend changes are committed only in the backend repository.
`npm run prepare:backend-tests` generates the ignored local mirror using
`GHARWORK_BACKEND_ROOT` (default `../ghar-work-backend`). The frontend owns
`scripts/backend-test-settings.py`, copied into the mirror for local tests only.

Tooling: `scripts/build-muvlk.mjs`, `scripts/muvlk-browser.mjs`,
`scripts/seed-muvlk-test.py`. Pre-existing uncommitted demo/chat changes remain
preserved; this integration did not author or revert those earlier changes.
