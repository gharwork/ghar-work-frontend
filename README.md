# GharWork frontend

Open `/admin#settings` to publish light and dark accent colors. Signed-out and signed-in pages refresh the palette every 15 seconds while visible. The logo palette can be restored from the same  screen.

  
## Customer/provider chat - November 18, 2026

Booking details open the corresponding real Muvlk conversation. Previously
enrolled recipients can be offline; encrypted sender/recipient copies are stored
in GharWork's own database and replies follow the same path. Completed bookings
retain follow-up chat, including a fresh transport session after a long absence.
Message retention remains 30 days. Backend source stays in its separate folder.
See [activation, credentials, behavior and local checks](docs/CHAT_ACTIVATION.md).
The backend key, registry sync and production-origin device authorization are
verified. Hosted browser acceptance still requires registration of the local test
origin. See [current provider setup and verification](docs/MUVLK_HOSTED_SETUP.md).

## Google login deployment fix - November 6, 2026

The separate backend's development build now applies pending database migrations
before deployment. Missing profile columns reproduced the reported Google
login/signup 500. `npm run check:backend` includes a read-only profile schema probe
and fails if that probe does not return its expected JSON 404. See
[the reproduction and rollout](docs/AUTH_FLOW.md#november-6-google-login-regression).

## Real Muvlk integration - November 6, 2026

Messages now defaults to the real Muvlk SDK integration. GharWork's backend
authorizes booking participants and stores encrypted sender/recipient copies;
an enrolled receiver can retrieve text after being offline. Encrypted vaults,
hybrid outbox/reload recovery, live attachments and audio/video calls are wired.
Missing backend configuration shows an unavailable state, never fake delivery.

The backend implementation is in
`D:/ghar-work-backend`; `integration/backend` is an ignored local test mirror.
Clone/update the backend separately, then run `npm run prepare:backend-tests`
before local integration tests. Set `GHARWORK_BACKEND_ROOT` for a different path.
Edit production backend code in its own repository.
Run `npm run test:chat:live` for two real browser clients against isolated Django,
SQLite and Muvlk signaling. `VITE_CHAT_MODE=preview` retains the earlier UI demo.

See [contracts, tested behavior, limitations and production setup](docs/MUVLK_INTEGRATION.md).
The November 3 and October notes below describe earlier stages.

React 18 / Vite frontend with responsive layouts, English/Urdu, light/dark
themes, reduced-motion support, loading states and accessible dialogs.

## Messages UI - November 3, 2026

Customer and worker accounts now have a **Messages** workspace at `#messages`,
matching the existing visual system. It includes conversation search, unread
and archived filters, individual drafts, replies, emoji, image/document
attachments, fare quotes and counter-offers, visit suggestions, shared
locations, service details and audio/video call preview screens with history.
Desktop has a three-panel layout; mobile has a full-screen conversation.
English, Urdu, light/dark themes and reduced motion are supported.

This is a clearly labelled interactive UI preview with sample contacts. Messages,
offers, files and calls stay in memory for this signed-in workspace and reset on
reload or sign-out. No chat API, booking write, payment, camera or microphone is
used. Guests and administrators do not receive this workspace. Real messaging
and calling still need backend contracts; see `docs/MESSAGES_UI.md`.

Run `npm run test:chat` with the same isolated QA server and Playwright environment
as `test:browser`. All 12 chat scenario groups, 20 existing browser scenarios and
27 API checks passed. Screenshots and reports are under ignored `artifacts/ui/`.

## Current integration - October 30, 2026

The active app includes authentication, customer/worker profiles, jobs,
proposals, bookings and account/profile administration. Backend requirements and
route differences are in `docs/BACKEND_HANDOFF.md`.

Build: `npm run build`. API regressions: `npm test`. Safe live health, catalogue
and CORS observations: `npm run check:backend`. Browser QA: `npm run test:browser`
with a preview on `http://127.0.0.1:5187` and `QA_PLAYWRIGHT_MODULE` pointing to
an available Playwright installation. Override the Edge binary with
`QA_BROWSER_PATH` if needed. No QA dependency is bundled in the app.

Use `npm run dev` and open `http://localhost:5173` for real API requests. Dev and
preview use that origin and fail clearly if its port is occupied. Develop CORS
allows `localhost:5173`; it does not currently allow `127.0.0.1:5173` or the
isolated QA preview origin. Browser QA mocks the backend.

The production build, 27 API checks and 20 browser scenarios passed. Browser QA
covers customer/worker onboarding, phone and Google sign-in/retry, profile edits,
deletion/linking, jobs, proposals, approval, booking accept/decline/complete/
cancel/resolve, admin permissions, outages, cross-tab sign-out and responsive
English/Urdu layouts. Mocked checks do not establish live authenticated success.

After Supabase resumed, the October 30 live check at 10:53 UTC returned healthy
HTTP 200, database connected, and HTTP 200 for roles and categories.

`VITE_API_CONTRACT=develop` selects verified live routes. Change to `documented`
only after the backend owner confirms the supplied document is deployed. Writes
never retry under an alternate schema. The updated backend returns nullable owner
profile IDs in `/auth/me/`; returning users load their profile automatically.
New accounts choose their role and complete its details before Home. See
[Login/signup flow and rollout](docs/AUTH_FLOW.md) for tests and the required
backend-first release order. Manual profile-ID recovery is no longer mounted.

Service health has a recoverable notice that omits database diagnostics. Required
area/city fields are collected, Places can populate them, and manual address
changes clear stale location data. Google script failures can retry. Web Locks
coordinate refresh across tabs where available; other browsers keep per-tab
single-flight refresh. Late login/refresh responses cannot revive an old session.

## Development only

Work on `develop`. Do not merge into `main` or publish production automatically.
The backend is owned separately and is not modified by this frontend integration.

```sh
npm install
npm run dev
npm run build
npm run preview
```

The published sites select their own API in `src/config.js`.

| Site | Backend |
| --- | --- |
| https://gharwork-dev.vercel.app | https://ghar-work-backend-develop.vercel.app |
| https://gharwork.vercel.app | https://ghar-work-backend.vercel.app |

In Vercel, open each backend project's **Settings → Environment Variables** and choose the environment serving the branch. Set `ENVIRONMENT=development` for develop and `ENVIRONMENT=production` for main. For chat, set `MUVLK_ENABLED=True`, `MUVLK_APP_ID`, and `MUVLK_API_KEY`. Register both site origins in the Muvlk application and in `MUVLK_ALLOWED_ORIGINS` (comma-separated). For phone delivery, set `SMS_GATEWAY_URL`, `SMS_GATEWAY_USERNAME`, `SMS_GATEWAY_PASSWORD`, and the gateway device's `SMS_GATEWAY_SIM_NUMBER` if required. Redeploy the backend after changing environment variables.

Google sign-in requires the public OAuth client ID and authorised browser
origins for the frontend domain. The existing client ID configuration is retained.
Never place client secrets or private keys in frontend environment variables.
The existing Vite `GOOGLE_` prefix exposes matching variables to the browser.

## Connected scope

- Google sign-in and six-digit phone OTP sign-in; real request/verify errors,
  expiry countdown, resend cooldown and duplicate-submit prevention.
- `/auth/me/` session restoration, permanent customer/worker role selection,
  and profile completion even when the account already has a role.
- Bearer authentication with one 401 retry, single-flight token refresh and
  storage of both rotated tokens. Network/server failures do not erase tokens.
  Requests time out after 20 seconds rather than leaving an indefinite loader.
- Authenticated logout, including use of the rotated refresh token if logout
  itself needs an access-token refresh.
- Paginated public roles and service categories; no seeded catalogue or prices
  are used in the active application.
- Customer/worker profile creation, owner detail fetch, partial update and
  confirmed profile-only deletion. Worker categories use real numeric IDs.
- Phone linking to the current account with `purpose: phone_link`; no token
  replacement on link success.
- Public worker profile links at `#worker/<profile-id>`. They do not enumerate
  IDs or display CNIC, account IDs or precise address/coordinates publicly.
- Admin-only users/worker/customer lists, filters, pagination, activate/deactivate,
  worker verification and confirmed profile-only deletion. Non-admin routes
  never issue admin API calls. The backend remains the authority on permissions.

Jobs, proposals and bookings use the develop route families in `src/jobsApi.js`.
The backend owner still needs to confirm authenticated schemas and business rules.
Worker directory/search, favourites, notifications, passkeys, payments and
ratings need additional contracts before their prototype components become active.
Chat and calling now have an explicitly labelled UI preview; live communication
still needs additional contracts.
Old local drafts remain untouched and are not uploaded as server records.

Addresses support manual entry, device location and optional Google Places search.
Places search requires `VITE_GOOGLE_MAPS_API_KEY`. Optional metadata is not fabricated.
Existing metadata is kept on non-address edits and cleared when a manual address
changes so stale coordinates are not saved against a new address.

## Contract differences verified against develop

Worker workflow changes start from frontend develop commit
`76bf6251ef539949768d6c18a4a0d292a22153bb`.
The backend develop source fetched on October 19, 2026 is
`aba36190758c07681f4403ff546de18a0f42fadf`.

The supplied API documentation differs from that backend source in these places:

1. Phone sign-in routes are mounted at `/api/v1/auth/phone/request-otp/` and
   `/api/v1/auth/phone/verify-otp/`, not `/api/v1/phone/...`. Both sign-in and
   linking use the verified `/auth/phone/` routes. There is no write fallback.
2. The current `WorkerProfileSerializer` accepts numeric IDs as `categories`,
   not `category_ids`. `saveProfile` in `src/api.js` maps the form's internal
   `category_ids` to `categories` for this source version. When the developer
   releases the documented contract, select `VITE_API_CONTRACT=documented`.
   Do not send both keys or automatically retry a write under another schema.
3. Current profile serializers require first and last names. The forms prefill
   account names and require both instead of assuming undocumented defaults.

The refresh response is the documented envelope
`{ success, message, data: { access, refresh } }`.
Do not revert to the previous raw SimpleJWT response assumption.
The OTP request's success message may contain a development code; the UI uses
only `data.expires_in` and never displays or logs that success message.

## Frontend structure

- `src/api.js`: envelopes, field errors, auth, pagination and supported endpoints.
- `src/App.jsx`: sign-in, restore, role and missing-profile routing.
- `src/PhoneScreen.jsx`, `src/OtpScreen.jsx`, `src/ModeScreen.jsx`: real auth steps.
- `src/ApiUi.jsx`: abortable loading/error/retry helpers and form controls.
- `src/ProfileForm.jsx`, `src/ProfilePage.jsx`: own profiles, phone linking,
  profile deletion and privacy-conscious public worker rendering.
- `src/AdminPage.jsx`: server-backed administration and action confirmations.
- `src/AppScreen.jsx`, `src/DashboardScreen.jsx`: supported navigation and categories.
- `src/WorkerScreens.jsx`: worker overview, services/pricing, verification and sharing.
- `src/WorkerProfileForm.jsx`, `src/workerProfile.js`: guided worker setup, validation
  and normalized partial updates; `src/worker.css`: responsive worker layouts.
- `src/navigation.js`: shared leave-page guard; worker forms protect unsaved edits
  across menu navigation, Back/Forward, sign-out and page unload.
- `src/Ui.jsx`, `src/professional.css`, `src/api-ui.css`: shared visual system.

## Worker workflow

Only English (`en`) and Urdu (`ur`) are available. Urdu uses Noto Nastaliq Urdu,
including the worker setup form; the interface layout remains left-to-right.
Theme and language preferences remain on the device. Profile drafts and CNIC
are never saved in browser storage.

1. Sign in, load `/auth/me/` and choose the permanent `WORKER` role if unset.
2. A missing own profile opens four steps: personal details, services/pricing,
   location, and review. Nothing is written until the final save. Categories
   come from every page of the backend catalogue, with loading, retry and empty
   states. Validation errors return to the matching step without losing input.
3. `#home` shows the saved worker's services, experience, price, profile checklist
   and verification status. These are profile values, not job or earning metrics.
4. `#services` edits categories, bio, experience and the single profile-wide price.
   `#account` edits the full profile. PATCH sends only normalized changed fields;
   an unchanged CNIC is not resent. Address changes clear stale Places metadata.
5. `#contact` opens authenticated phone linking. OTP errors can be corrected;
   linking does not replace the existing access or refresh token.
6. `#verification` distinguishes account verification from the admin-managed
   worker flag. Refresh uses the authenticated own-profile GET and cancels when
   leaving the screen. There is no invented application, upload or review queue.
7. Preview and share use `#worker/<profile-id>`. Clipboard failure offers manual
   copying. The rendered public page omits CNIC and street address, but the API
   itself still exposes them; the share dialog warns about this develop limitation.
8. Confirmed profile deletion keeps the account and worker role, then returns to
   worker setup. A missing profile during refresh also returns to setup; a failed
   PATCH offers explicit re-setup with an unsaved-changes confirmation.

Worker-only routes are not mounted for customers or guests. There are no fake
earnings, withdrawals, availability, per-category prices,
service-radius controls or document uploads. These need backend endpoints first.

## Session and security notes

For the account-loading response investigation, safe diagnostic fields, verified
develop probes and backend handoff, see `docs/ACCOUNT_LOADING_ISSUE.md`.

Existing storage keys `gw_access` / `gw_refresh` are retained for compatibility.
If storage is blocked, tokens are kept in memory and a session-only notice is
shown. Tokens in browser storage are exposed to scripts on the origin: avoid
untrusted scripts and review CSP before release. Secure HttpOnly cookie sessions
would require backend work and are not introduced here.
CNIC and profile drafts are not persisted in local storage by these forms.
The current public worker API itself returns CNIC and address fields. Hiding them
in the UI does not remove them from network responses; the backend owner should
review that public serializer before production.
Web Locks coordinate refresh across tabs where available. Storage events
synchronize sign-out/account changes, and failed Google script loads can retry.

## Validation and release checklist

Use `npm run build` and isolated mocked API/browser checks. Do not send actual
OTPs, create accounts, delete profiles or change admin records merely to test the
frontend. Live health/roles/categories can be checked with read-only GETs.
Ignored local QA output belongs under `artifacts/ui/`; no test dependency is added.

Before merging to main, confirm the three contract differences with the backend
developer, exercise real Google/phone flows with an authorised test account,
confirm browser CORS and OAuth origins, and review deployment configuration.
Build success and mocked tests alone are not proof of live end-to-end success.

The previous October 18 read-only dependency audit found four existing findings:
`sharp`, `source-map-js`, `vite` (high) and `esbuild` (moderate). Package versions
and the lockfile are intentionally unchanged. Review compatible updates before
production. The previous frontend-only 22-check QA report is historical and does
not validate this new API integration.

### Integration verification - October 19, 2026

- Production build passed.
- 19 isolated API contract checks passed, including refresh races, rotation,
  cancellation and request timeout handling.
- 11 isolated browser scenario groups passed: Google/phone sign-in, OTP errors
  and resend, missing-profile onboarding, worker validation, partial updates,
  phone linking, deletion confirmations, admin permissions/actions, category
  failures, theme/Urdu and responsive widths from 320 through 1920 pixels.
- Live read-only develop GET checks passed: healthy database, three roles and
  seven service categories. No live authenticated writes were performed.
- Local reports: `artifacts/ui/api-contract-results.json` and
  `artifacts/ui/connected-browser-results.json` (ignored by Git).

### Worker workflow verification - October 19, 2026

- Production build and 19 isolated API contract checks passed.
- All 11 existing browser scenario groups passed after adapting the worker
  onboarding check to the four-step form.
- 20 worker checks passed: setup and review, CNIC validation/error retry, minimal
  updates, category pagination/search/failures, clipboard fallback, phone linking,
  verification refresh/cancellation, deletion and missing-profile recovery,
  expired-session handling, role gates, guarded Back/Forward and unsaved edits.
- Responsive English layouts at 320, 390, 768, 1024 and 1440 pixels passed;
  Urdu worker pages at 390 pixels and Urdu onboarding at 320 pixels passed.
  Nastaliq rendering, dark theme and reduced motion were checked in the browser.
- API requests were mocked. No real OTPs, account/profile writes or admin actions
  were performed. Live Google/phone sign-in still needs an authorised test account
  and matching OAuth/CORS origins; these checks do not prove live end-to-end auth.
- Report: `artifacts/ui/worker-workflow-results.json`; screenshots and cached
  test fonts are under ignored `artifacts/ui/`, not in the shipped application.
- Backend develop source is unchanged, and no main-branch merge or deployment
  is part of this frontend-only work.

Local marketplace demo with an isolated database: `npm run market:demo`. Browser test: `npm run test:market`.
