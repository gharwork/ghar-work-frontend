# GharWork frontend

React 18 / Vite frontend with responsive layouts, English/Urdu, light/dark
themes, reduced-motion support, loading states and accessible dialogs.

## Development only

Work on `develop`. Do not merge into `main` or publish production automatically.
The backend is owned separately and is not modified by this frontend integration.

```sh
npm install
npm run dev -- --host 127.0.0.1
npm run build
npm run preview -- --host 127.0.0.1
```

The current API base is `https://ghar-work-backend-develop.vercel.app` in
`src/config.js`. It deliberately does not target the production backend.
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

No booking, worker search/list, favourites, chat, notifications, passkey, payment
or rating endpoints are implemented in the supplied backend. Those operational
actions are not exposed by the active application. Older prototype components
and local workspace files remain on disk, but are not imported by the new shell.
Old local drafts are left untouched; they are not uploaded or treated as bookings.

Addresses are entered manually. Optional Places metadata is not fabricated.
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
   releases the documented `category_ids` serializer, remove that mapping.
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
jobs, bookings, earnings, withdrawals, chat, availability, per-category prices,
service-radius controls or document uploads. These need backend endpoints first.

## Session and security notes

Existing storage keys `gw_access` / `gw_refresh` are retained for compatibility.
If storage is blocked, tokens are kept in memory and a session-only notice is
shown. Tokens in browser storage are exposed to scripts on the origin: avoid
untrusted scripts and review CSP before release. Secure HttpOnly cookie sessions
would require backend work and are not introduced here.
CNIC and profile drafts are not persisted in local storage by these forms.
The current public worker API itself returns CNIC and address fields. Hiding them
in the UI does not remove them from network responses; the backend owner should
review that public serializer before production.
Single-flight refresh is scoped to one browser tab. Cross-tab token coordination
and Google script-load retry are not changed by the worker workflow work.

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
