# Login and API audit - October 19, 2026

## Scope and evidence

- Frontend: `develop`, commit `76bf6251ef539949768d6c18a4a0d292a22153bb`.
- Backend: fetched `develop`, commit `aba36190758c07681f4403ff546de18a0f42fadf`.
- Hosted frontend tested: `https://gharwork-dev.vercel.app`.
- Backend tested: `https://ghar-work-backend-develop.vercel.app` only.
- Hosted frontend serves `/assets/index-CJxWyrJ4.js`, matching the local final build.
- 21 live HTTP probes: public GETs, CORS OPTIONS, and deliberately invalid auth
  bodies that fail before creating an account or sending an OTP.
- Three isolated browser environments and three reproduced frontend regressions.
- No valid OTP request, real Google account sign-in, profile/admin mutation,
  production-backend request, or public worker ID enumeration was performed.
- Application code, backend code and `main` were not changed by this audit.

Evidence labels below distinguish live observations, isolated reproductions and
source findings. A source finding is not a claim that it was exploited live.

## 1. Google rejects local login origins

**Priority:** High for local login. **Owner:** Google OAuth configuration owner.
**Evidence:** Live isolated browser.

| Frontend origin | Google button response | Category loading |
| --- | --- | --- |
| `https://gharwork-dev.vercel.app` | 200; no GSI origin error | Works, seven categories |
| `http://localhost:5173` | 403; origin rejected | Works |
| `http://127.0.0.1:4173` | 403; origin rejected | Blocked by backend CORS |

Google's console error is:

```text
[GSI_LOGGER]: The given origin is not allowed for the given client ID.
```

This happens before a Google ID token reaches the backend. Changing the backend
Google endpoint alone will not fix it.

**Requested action:** Add the exact local origins actually used for testing to
the configured OAuth Web client under Authorized JavaScript origins. In this
project that includes `http://localhost:5173`, `http://127.0.0.1:5173` and
`http://127.0.0.1:4173`. Retain the hosted develop origin. Verify the frontend
public client ID matches the backend's expected `GOOGLE_CLIENT_ID` audience;
an audience mismatch has not been established by this audit.

The hosted button loading successfully does not prove that a real account's
consent/token exchange will succeed. That step requires an authorised test user.

## 2. Backend CORS blocks the documented local preview setup

**Priority:** High for local API use. **Owner:** Backend/deployment configuration.
**Evidence:** Live OPTIONS and GET headers, plus browser failure.

For both `http://127.0.0.1:5173` and `http://127.0.0.1:4173`:

```text
OPTIONS /api/v1/auth/google/
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type

HTTP 200
Access-Control-Allow-Origin: missing
```

`GET /api/v1/categories/service-categories/` also returns 200 JSON but no
`Access-Control-Allow-Origin` for these origins. The browser therefore hides the
response and displays a network/CORS failure. HTTP 200 in curl is not sufficient.

`http://localhost:5173` and both configured hosted origins do receive the correct
CORS header. Do not report hosted develop as CORS-broken: it passed this audit.

**Requested action:** Add the exact loopback origins/ports used by the frontend
to `CORS_ALLOWED_ORIGINS`. Keep the allowlist restricted rather than enabling all
origins. Retest both JSON POST preflight and authenticated `Authorization` headers.

Source: backend `config/settings.py:36`. The fetched list also contains trailing
slashes on some origins; normalise these, but the live hosted headers already
work and those slashes are not the demonstrated hosted login failure.

## 3. OTP success message exposes the verification code

**Priority:** Critical source-level release blocker. **Owner:** Backend.
**Evidence:** Current develop source; not tested with a real phone.

Backend `apps/accounts/views/phone_otp_view.py:53` guards `data.dev_otp` with
`SMS_DEV_MODE`, but line 58 always interpolates `otp_code` into the success
message. That second disclosure is not guarded by development mode.

An OTP must establish access to the phone; disclosing it in the unauthenticated
request response defeats that proof. Hiding the message in the frontend is not
a security fix because the response remains accessible to the caller.

**Requested action:** Remove the code from `message` in every mode. If a test-only
code mechanism is retained, restrict it to an explicitly controlled development
setup; never return it from a publicly accessible real-account authentication
flow. Verify the deployed release separately before declaring this fixed.

## 4. Development SMS can report success without delivering a text

**Priority:** High when diagnosing an OTP that never arrives. **Owner:** Backend
deployment/SMS integration. **Evidence:** Source-confirmed behaviour; actual
deployed `SMS_DEV_MODE` value and SMS delivery were not tested.

- `config/settings.py:239` defaults `SMS_DEV_MODE` to true in development.
- `apps/accounts/services/sms_service.py:27` logs/prints the message and returns
  without calling the gateway when that flag is true.
- The frontend deliberately ignores `dev_otp` and does not reveal OTP secrets.

Therefore a development deployment left at its default can show "code sent"
while no SMS is sent. This is a conditional explanation, not proof that the
current gateway is down.

**Requested action:** Confirm the actual deployment flag and gateway settings.
For real-phone QA, use an authorised test number, disable development SMS mode,
and verify gateway acceptance and delivery. Do not make production OTPs visible
in the UI as a workaround.

## 5. Public worker serializer includes private identity/address fields

**Priority:** High privacy risk. **Owner:** Backend.
**Evidence:** Current source and supplied response contract; no real profiles read.

`apps/profiles/views/worker_profile_view.py:35` makes worker detail GET public and
line 47 returns the full `WorkerProfileSerializer`. That serializer includes
`cnic_number`, `user`, street/formatted address, coordinates and `place_id`.

The current frontend does not render CNIC or precise addresses publicly, but
those fields are still present in the network response under this implementation.

**Requested action:** Use a separate public serializer containing only intended
public fields, such as name, bio, city, services, price, experience and worker
verification. Keep identity documents and precise locations owner/admin-only.

## 6. Frontend session cache does not follow other tabs

**Priority:** High for session reliability. **Owner:** Frontend, not backend.
**Evidence:** Reproduced against the actual `src/api.js` module with isolated tokens.

`src/api.js:17` and `src/api.js:18` always prefer `memoryTokens` after sign-in or
refresh. Storage changes from another tab do not invalidate that cache.

Reproductions:

1. Another tab stores rotated tokens. This tab still submits its old refresh
   token, receives 401, and deletes the newer valid tokens from shared storage.
2. Another tab signs out and clears storage. This tab still reports a session
   from its in-memory tokens and does not immediately return to sign-in.

**Requested action:** Synchronise tab/session changes, invalidate cached tokens
on storage/session events, and coordinate refresh across tabs. A failing refresh
must not erase a different, newer session. The current single-flight promise
coordinates requests within one tab only.

## 7. Google loader cannot recover from its first script failure

**Priority:** Medium. **Owner:** Frontend.
**Evidence:** Reproduced using the actual `src/googleClient.js` module.

At `src/googleClient.js:14`, an existing `scriptPromise` is always reused. At line
22, a script network error rejects it without clearing the cached promise.
Returning to the sign-in screen after the network recovers therefore reuses the
same rejection; no second Google script request is made. A full page reload is
currently required.

**Requested action:** Clear failed script/loading state, provide an explicit
retry, and keep the active credential callback consistent across retries.

Related UX issue: `src/GoogleOverlay.jsx:32` marks the integration ready as soon
as `renderButton` returns, even though the Google iframe may subsequently reject
the origin. The local 403 origin failures did not produce a useful in-app
configuration message.

## 8. Backend documentation and profile validation diverge

**Priority:** Medium. **Owner:** Backend/API documentation, with coordinated
frontend updates. **Evidence:** Live phone route check plus current source.

### Phone paths

- `/api/v1/phone/request-otp/` returns HTML 404.
- Actual routes are `/api/v1/auth/phone/request-otp/` and
  `/api/v1/auth/phone/verify-otp/`.
- The current frontend already uses the working `/auth/phone/` routes.

### Worker category field

The documentation requires `category_ids`. The current serializer declares
`categories` as a writable list of primary keys instead. The frontend currently
maps its internal `category_ids` to `categories` for this exact source version.
Agree on one contract and update both sides together.

### Optional names are actually required during creation

Profile models define non-blank first/last names. Their model serializers do not
mark them optional. Views call `serializer.is_valid()` before service-level name
defaults can run. Omitting names can therefore fail before those defaults apply.
The frontend currently requires both, which also affects users without a family
name. Implement the documented optional-name behaviour consistently.

### Worker create-or-update can reject its own CNIC

`WorkerProfileSerializer(data=request.data)` is constructed without the existing
profile instance for POST and PATCH (`worker_profile_view.py:14` and `:50`).
With unique `cnic_number` on the model, an update that resubmits the user's
unchanged CNIC can be treated as a duplicate record. This is a source-derived
validation issue; it was not tested on a real worker account.

**Requested action:** Resolve and authorise the existing profile before update
validation, pass its instance into the serializer, and test repeat POST plus PATCH
with unchanged CNIC. Do not remove uniqueness or allow another worker's CNIC.

## 9. OTP consumption is not atomic in the application source

**Priority:** High hardening item. **Owner:** Backend.
**Evidence:** Source review, not a live concurrency attack.

`apps/accounts/services/otp_service.py:69` checks `verified_at` and `attempts`,
increments a loaded value, and later saves it. The view selects the record
without locking it. Two concurrent requests can operate on the same pre-update
record, so the single-use/attempt-limit guarantees require concurrency tests.
The resend cooldown check and OTP creation are separate as well.

**Requested action:** Atomically lock/check/consume the relevant OTP and update
attempt counters; test concurrent verify and resend requests against an isolated
database. Check authentication for phone-link before consuming a verification
code, rather than only in `_link_phone` after OTP verification.

## Responses that are working

The live backend is not generally unavailable:

| Probe | Actual result |
| --- | --- |
| Health | 200, development, database connected |
| Hosted categories | 200, seven categories, valid CORS |
| Google request missing `id_token` | 400, standard field-error envelope |
| Google malformed token | 400, `Invalid Google token.` |
| Phone missing/invalid phone | 400, standard field-error envelope |
| OTP verify missing fields | 400, phone/code field errors |
| Invalid refresh token | 401, standard envelope |
| Unauthenticated me/profile/admin | 401, standard envelope |

These intentionally invalid requests validate error handling only. They do not
prove that valid Google sign-in, real SMS delivery, token rotation with a real
account, or owner/admin writes work end to end. Previous mocked-flow successes
also did not cover Google origin configuration, real CORS, or cross-tab refresh.

## Backend developer handoff

1. Remove OTP values from all success messages immediately; audit any deployed
   version containing the same code.
2. Confirm the actual `SMS_DEV_MODE` and gateway setup for authorised real-phone QA.
3. Add the used loopback origins to backend CORS; keep hosted origins working.
4. Coordinate with the OAuth owner to authorise the local frontend origins.
5. Split the public worker serializer from the private owner/admin serializer.
6. Align phone paths, category IDs and optional-name contracts with the docs.
7. Validate worker updates using the existing instance so unchanged CNIC is valid.
8. Make OTP consumption/counters and resend handling concurrency-safe.

Frontend-owned follow-up: cross-tab token/session coordination, retryable Google
script loading, and clearer OAuth configuration errors. These should not be
assigned to the backend developer as backend response defects.

## Local evidence files

- `artifacts/ui/login-live-results.json`: HTTP status/header/error-envelope matrix.
- `artifacts/ui/login-browser-results.json`: browser console and deployment checks.
- `artifacts/ui/login-frontend-regressions.json`: three reproduced frontend failures.
- `artifacts/ui/login-hosted-develop.png`, `login-local-preview.png`,
  `login-local-dev.png`: isolated sign-in screenshots.

These QA artifacts are ignored by Git. This report contains no real tokens,
verification codes, personal profile records or private deployment credentials.
