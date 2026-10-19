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

Frontend develop was fetched at `4d138d778c49441cd23319bd4328626110eb3047`.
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
- `src/Ui.jsx`, `src/professional.css`, `src/api-ui.css`: shared visual system.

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
