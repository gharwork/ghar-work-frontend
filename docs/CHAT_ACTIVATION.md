# Customer/provider chat activation

The implementation uses the real Muvlk SDK from the authorized project at
`D:/MuvlkSecrets/muvlk-call-ui`. Its browser/transport/crypto sources match the
reviewed revision pinned in `public/vendor/muvlk/manifest.json`. The SDK bundles
remain included in normal frontend builds; no public npm SDK is assumed.

Frontend source belongs to `D:/Ghar.work`. Production backend source and
migrations belong to `D:/ghar-work-backend`. The local browser runner now uses
that backend directly, with test settings and a disposable SQLite database in
the frontend's ignored artifacts directory. It does not copy backend source.

## Behavior

- Only the authenticated customer and provider assigned to a booking can join.
  Pending bookings and unrelated accounts cannot obtain chat access.
- Open Messages from the booking details to open `#messages/<bookingId>`.
  Completed bookings keep their follow-up conversation; cancelled bookings keep
  readable history and disable new messages. Account/device revocation still
  removes access.
- Both people enroll their browser once and preserve its encrypted vault and
  passphrase. After enrollment, the recipient can be absent when the sender
  sends. The backend atomically stores encrypted sender and recipient copies;
  the recipient retrieves and decrypts their copy when they return. Replies use
  the same flow in the other direction.
- The booking conversation and enrolled device keys remain in our database.
  Muvlk sessions are temporary transport. Reopening a completed booking after a
  year creates a fresh session if needed and enrolls the existing approved keys.
  Sending still requires internet access to the backend/control authority.
- Message retention remains **30 days**. A conversation can reopen after a year,
  but messages older than their retention period are expired. Sessions and
  conversation identity are separate from ciphertext retention.
- DB rows contain the SDK ciphertext envelope and necessary routing metadata.
  Plaintext message content and private device keys are not sent to the server.
  React renders decrypted text without inserting HTML.
- Delivery/read and database-save status are separate. Failed uploads stay in
  the encrypted local outbox and retry with the same IDs/ciphertext, including
  after reload. Validation failure in either copy rolls back the entire save.
- Calls and approved files use the real SDK and require both clients connected
  to the same conversation. Files remain live-only (8 MiB); calls/files do not
  have offline database persistence.

## Backend variables when the API key is supplied

Get the matching application ID and backend credential from Muvlk's SDK-enabled
API key / Applications configuration. A public-room-only key is insufficient.
The current source supports the new single-key contract; the selected hosted
Muvlk release must also support/activate that registration.

Configure these on the **backend**, using `.env.chat.example` there as the
template. Never add the credential to a `VITE_` variable or frontend repository.

```dotenv
MUVLK_ENABLED=True
MUVLK_APP_ID=<matching registered application ID>
MUVLK_API_KEY=<backend API key>
MUVLK_APPLICATION_SECRET=
MUVLK_CONTROL_URL=https://muvlk.onrender.com
MUVLK_SIGNALING_URL=wss://muvlk.onrender.com/v1
MUVLK_ALLOWED_ORIGINS=https://gharwork-dev.vercel.app,http://localhost:5173
MUVLK_RETENTION_SECONDS=2592000
```

The website/console is `https://muvlk.vercel.app`. Control may also use its
supported integration forwarder, provided it addresses the same authority as
the configured WebSocket endpoint. Legacy application-secret registration
remains supported by leaving `MUVLK_API_KEY` empty and setting
`MUVLK_APPLICATION_SECRET`; do not configure two different credentials.

Register the exact frontend origins with Muvlk and Django CORS. Localhost and
127.0.0.1 are different origins. Bootstrap fails clearly while credentials are
missing. Register authenticated TURN for calls across networks that need relay;
local direct WebRTC verification does not prove internet NAT connectivity.

Before live release, apply existing chat migrations to the intended backend DB
using its normal configuration and deployment procedure:

```powershell
# From D:/ghar-work-backend with the application's Python environment:
python manage.py migrate
python manage.py chat_maintenance
```

Schedule `chat_maintenance` daily. Authorization also removes expired
conversation history/obsolete registries before creating a replacement session,
so a long absence does not exhaust the registry quota. No production database
changes or deployment are performed by the local verification command.

## Repeatable local checks

Use the existing Python environment at `artifacts/muvlk/venv/Scripts/python.exe`
or set `CHAT_TEST_PYTHON`. `MUVLK_SOURCE`, `MUVLK_NODE_MODULES`,
`GHARWORK_BACKEND_ROOT`, `QA_PLAYWRIGHT_MODULE` and `QA_BROWSER_PATH` override
local paths. The runner uses synthetic accounts, local signaling, the real SDK,
and a disposable DB, and blocks external browser requests.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:chat:live
$env:PYTHONPATH='D:/Ghar.work/scripts;D:/ghar-work-backend'
$env:PYTHONDONTWRITEBYTECODE='1'
& artifacts/muvlk/venv/Scripts/python.exe D:/ghar-work-backend/manage.py test apps --settings=chat_test_settings --noinput
```

Live acceptance with the supplied registered credential, deployed PostgreSQL,
and two real devices/networks remains a separate release check. Device recovery
across a new browser is not automatic; keep the original vault/passphrase.

## Verification on November 18, 2026

- 118 backend tests passed, including malformed-ciphertext rejection, atomic
  rollback, completed-booking follow-up and a virtual one-year session rollover.
- 35 existing frontend API tests and the production build passed.
- 15 real local two-browser scenarios passed with no page errors, including
  both directions of recipient-offline messages, ciphertext-only DB rows,
  room restart, actual booking completion, reload/outbox recovery, files, video,
  mobile navigation and wrong-passphrase recovery.
- Screenshots are under `artifacts/chat-final/screenshots/`; the report is
  `artifacts/chat-final/browser-results.json`. These show synthetic test users.

## Hosted activation on November 19, 2026

Current provider settings and evidence are in [MUVLK_HOSTED_SETUP.md](MUVLK_HOSTED_SETUP.md).
The supplied key is stored only in the separate backend's Git-ignored .env.
MUVLK_CONTROL_ORIGIN is supported; MUVLK_CONTROL_URL takes precedence.

The user fixed Render TRUST_PROXY=1 after the initial HTTP 426 response. The
Muvlk account API now verifies that the supplied key is valid with the required
room permissions. The remaining provider blocker is Muvlk's Vercel SDK registry:
/api/integration-registry returns HTTP 503, Registry is not configured. Render
therefore returns 401 for this SDK app/key until the matching console/Render
registry settings are deployed. Application matching and allowed origins still
need hosted session/device-grant verification.

The matching private console.env and render.env files already exist under
D:/MuvlkSecrets/muvlk-call-ui/.local/sdk-integration. The linked guide names their
correct projects and required settings without including any secret values.

After provider setup, run npm.cmd run check:chat:hosted followed by
npm.cmd run test:chat:hosted. The runner keeps GharWork accounts/DB synthetic and
local, uses hosted Muvlk, and revokes its created sessions on exit. It never
restarts a hosted service or deploys GharWork. Backend management command
chat_check_muvlk provides safe credential diagnostics with the normal backend
environment; --exercise also tests a disposable session and device grant.

Final local checks passed: 122 backend tests, 35 frontend API tests, production
build, migration consistency, and 15 real-browser scenarios with no page errors
and a clean exit. Source candidates contain no literal Muvlk credential. Final
browser evidence: artifacts/muvlk/run-1795107789280/results.json and adjacent
screenshots. Hosted registration evidence:
artifacts/muvlk/hosted-registration-1795108259800.json.

Chrome inspection was blocked by its automatic access check because the current
URL permission could not be verified. No hosting settings were changed through
the browser. PostgreSQL, two-network TURN acceptance, and GharWork release remain
unverified.

## Provider verification on November 20, 2026

The user added both provider environments. Registry sync and the supplied SDK
app/key now work. Session creation, authoritative reads, device enrollment for
https://gharwork-dev.vercel.app, and temporary-session cleanup all passed. The
actual Django backend also passed hosted authentication/read-access verification.

The local hosted browser test remains blocked because http://localhost:5173 is
not in this SDK application's allowed origins (HTTP 403). Production-origin
acceptance does not prove hosted messaging, files, video or GharWork deployment.
Current details and evidence are in [MUVLK_HOSTED_SETUP.md](MUVLK_HOSTED_SETUP.md).

The hosted runner now seeds a unique, JavaScript-safe synthetic booking ID so
its idempotency key does not reuse production booking IDs. Isolated SQLite seed
verification passed with exactly one booking and no broken foreign keys. Its
cleanup reconciles an initial remote session even if failed enrollment rolled
back the local session row. No production GharWork database was modified.
