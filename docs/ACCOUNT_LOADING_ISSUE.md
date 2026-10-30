# Account-loading response investigation

Date: October 19, 2026. Frontend changes are local to `develop` and are not pushed
or deployed as part of this investigation. Backend source is read-only.

## What the screenshot establishes

The old message, "The server returned an unreadable response", originates in
`src/api.js` when reading a response as JSON fails. The screenshot alone does
not establish the response status, body, failing endpoint, or server exception.
An HTML error page, an empty/truncated response, or another non-JSON body can
produce it; none is confirmed as the specific live response in this case.

Session restoration calls these endpoints in order:

1. `GET /api/v1/auth/me/`.
2. On an authenticated 401, `POST /api/v1/auth/token/refresh/`, then one retry.
3. For an assigned customer/worker role, the matching own-profile GET:
   `/api/v1/profiles/customer/` or `/api/v1/profiles/worker/`.

Failure at any of these stages can show the account-loading error screen.
No connected browser with the affected session was available, so the exact
authenticated failure and its root cause remain unconfirmed. Do not report
that live login is fixed based on the mocked regression checks.

## Live checks

The following probes targeted only
`https://ghar-work-backend-develop.vercel.app` on October 19, 2026. The initial
health/CORS checks returned response timestamps around 17:51 UTC. Requests used
the hosted frontend origin `https://gharwork-dev.vercel.app`.

| Probe | Observed response |
| --- | --- |
| `GET /` | 200 JSON; development; database connected |
| `GET /api/v1/roles/roles/` | 200 JSON; three roles |
| `GET /api/v1/categories/service-categories/` | 200 JSON; seven categories |
| `GET /api/v1/auth/me/` without auth | 401 JSON; credentials not provided |
| Account and both own-profile GETs with an invalid fixture bearer | 401 JSON; token rejected |
| Refresh POST with an invalid fixture string | 401 JSON; token rejected |
| Account GET CORS preflight with authorization header | 200; hosted origin, method and header allowed |

Actual GET responses also included the allowed hosted origin. These probes do
not establish that a valid user's account/profile reads or refresh will succeed.
They show that the service was reachable and that a blanket hosted-origin CORS
failure or total backend outage was not reproduced at the time of testing.

The hosted frontend returned 200 and referenced `index-DyVFKPWZ.js`, the same
asset filename as the local pre-fix build. Production was not probed or changed.
No real OTPs, user tokens, account writes, profile writes or admin actions were
used. The refresh probe's deliberately invalid value cannot rotate a user token.

## Backend developer handoff

The fetched backend `origin/develop` is
`aba36190758c07681f4403ff546de18a0f42fadf`; backend files were not modified.

A relevant source-level gap is in
`apps/common/api_exception_handler.py`: unhandled exceptions return `None`,
delegating to Django's default 500 handling rather than the API JSON envelope.
`config/settings.py` also enables `DEBUG` for the development environment.
An unhandled exception can therefore return HTML instead of the documented
JSON error contract. This is a possible explanation, not proof of the specific
exception behind the screenshot.

Ask the backend developer to:

1. Reproduce with an authorized test account and identify whether account,
   refresh, or the own-profile read failed. Do not send real tokens in chat.
2. Inspect the develop deployment logs at the failed request's time and path;
   correlate a platform request ID when available. Investigate the actual
   exception before selecting a fix such as a database/schema change.
3. Ensure unhandled application exceptions return a generic JSON 500 envelope
   with the proper HTTP status. Keep tracebacks and sensitive diagnostics in
   server logs, not browser responses. Platform-generated errors may need
   separate deployment/runtime investigation.
4. Review debug-page exposure on the publicly reachable develop service.
5. If browser-visible request IDs are desired, expose an appropriate correlation
   header through CORS. The frontend can show `X-Vercel-Id` only when the browser
   is allowed to read it; absence of that header does not prevent recovery.

After the frontend change is deployed, the affected user can expand **Request
details** and share the endpoint, HTTP status, content type, UTC request time and
optional request ID. These details omit tokens, query strings, request bodies,
and raw response bodies. A screenshot of that panel is enough; do not send a raw
HAR or Authorization header.

## Frontend changes and verification

- Retain status and safe request metadata instead of hiding all unreadable
  responses behind one message. Non-JSON 5xx responses show temporary service
  unavailability, not a false sign-in or profile-completion success.
- Show collapsible request details with English/Urdu labels. Raw HTML and server
  traces are never inserted into the page or diagnostics.
- Only a valid error-envelope 404 counts as a missing profile. HTML/malformed
  route failures no longer open onboarding or discard the loaded profile.
- Preserve existing tokens on server/network failures and allow explicit retry.
  Existing 401 refresh/rotation and one-retry behavior remain unchanged, including
  non-JSON 401s. No automatic retries of writes are added.
- Production build passed; 27 isolated API checks, 15 browser scenario groups,
  and 20 worker checks passed with mocked authenticated calls. Browser checks
  include malformed account/profile/refresh responses, retry, privacy, English/
  Urdu, keyboard access and 320px layouts.

Local test reports remain under ignored `artifacts/ui/`. These checks validate
frontend behavior, not a live authenticated end-to-end login.
