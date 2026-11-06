# Login and signup flow

Returning users sign in with Google or phone OTP, fetch `/api/v1/auth/me/`,
fetch their own saved profile, and open `#home`. A normal page reload keeps a
valid deep link. New accounts choose CUSTOMER or WORKER, complete that role's
profile, and open Home. Incomplete signup resumes from the database after reload.

## Authoritative contract

The authenticated user response now includes read-only `customer_profile_id`,
`worker_profile_id` (positive integer or null), and `onboarding_step`:

- `choose_role`: no role selected.
- `complete_profile`: role selected but no profile exists.
- `ready`: profile exists, or the account is ADMIN.

These fields are also included in the user returned by Google/OTP login and
role selection. The frontend uses the role and nullable profile ID from `me`,
then existing authenticated numeric profile-detail routes. It never needs a
manually entered ID, cached ID, booking, proposal or job to find its owner.

Only a server-confirmed null profile reference starts profile setup. A failed
profile read, a missing field on an older backend, or a wrong-owner response
shows a recoverable account error and retains the session. It must not silently
create another profile. Configured legacy self-profile contracts remain explicit
opt-ins; the default develop contract uses the fields above.

## Profile and permission fixes

Both profiles persist `address_line` and `city` in the database. The additive
profiles migration leaves existing records intact; old records get empty values
and retain any existing `formatted_address`. No guessed address backfill is done.

Role selection uses a conditional database update so two stale requests cannot
change a previously selected role. Worker setup can be retried with the owner's
same CNIC; it cannot claim another worker's CNIC or self-assign verification.
Omitted categories and verification status are preserved on a repeated setup.
Existing account authentication, booking authorization and public profile privacy
remain in force.

## Validation

Clone/update the separate backend and run `npm run prepare:backend-tests` first.
`GHARWORK_BACKEND_ROOT` defaults to `../ghar-work-backend`. The generated
`integration/backend` mirror is ignored; production backend source stays in its
own repository. `scripts/backend-test-settings.py` is the local-only settings.

- `npm test`: frontend API, ownership, stale-ID, missing-profile and session tests.
- `npm run build`: production frontend build.
- `npm run test:auth:live`: local Chrome + actual Django, SQLite, OTP verification,
  JWT sessions, profile writes and reads. Covers Google/phone returning accounts,
  both signup roles, incomplete-signup reload, Home routing, errors and stale IDs.
  Google token verification and SMS delivery use explicit synthetic test doubles;
  this does not claim a live Google OAuth or real SMS-provider delivery test.
- `manage.py test apps --settings=config.chat_test_settings --noinput` in the
  portable backend: authentication/profile/security and existing business/chat tests.
- `scripts/browser-integration.mjs`: mocked full-app regression scenarios.

The auth browser harness starts localhost ports 5188/5189 and shuts them down.
It uses a fresh database under `artifacts/auth/`; no production data is touched.
`QA_PLAYWRIGHT_MODULE`, `QA_BROWSER_PATH` can override local browser tooling.
The Python environment is `artifacts/muvlk/venv/Scripts/python.exe`.
Do not deploy `scripts/auth-test-server.py` or the isolated test settings.

## Recorded checks (2026-11-06)

- 65 Django tests passed; migration drift check passed.
- 35 frontend API tests passed; production build passed.
- 11 auth browser scenarios passed: `artifacts/auth/run-1793960528415/results.json`.
- 20 full-app browser scenarios passed: `artifacts/ui/final-integration-browser-results.json`.
- 12 real local Muvlk scenarios passed again after the auth changes:
  `artifacts/muvlk/run-1793960962982/results.json`.
- Nine backend files copied and SHA-256 checked against the tested portable copy.

## Backend files

Changes are prepared in `integration/backend` and copied to the actual repository
`D:/ghar-work-backend` after testing:

- `apps/accounts/serializers.py`
- `apps/accounts/services/role_service.py`
- `apps/accounts/services/user_service.py`
- `apps/accounts/test_onboarding.py`
- `apps/profiles/models.py`
- `apps/profiles/serializers.py`
- `apps/profiles/services/worker_service.py`
- `apps/profiles/views/worker_profile_view.py`
- `apps/profiles/migrations/0002_customerprofile_address_line_customerprofile_city_and_more.py`

Frontend changes: `src/App.jsx`, `src/api.js`; test scripts and package command.

## Required rollout

1. Deploy the backend with its profiles migration. The backend's `vercel.json`
   now runs `python manage.py prepare_deploy` before publication: Git branch
   `develop` with `ENVIRONMENT=development` applies pending migrations; all other
   environments only check them. Migration failures stop deployment.
2. Confirm authenticated `/auth/me/` returns the two nullable profile references,
   and that create/read persists address_line/city. These are GharWork contracts,
   independent of the pending Muvlk application credentials.
3. Deploy the matching frontend with `VITE_API_CONTRACT=develop` and its correct
   backend URL. Do not deploy this frontend before the new backend contract.
4. Verify approved Google redirect/origins and real SMS delivery on staging.
   Muvlk credentials, origins, TURN and chat rollout requirements remain listed in
   `MUVLK_INTEGRATION.md`.

Changes are published to each repository's `develop` branch on request. The
backend development build applies development migrations. Production migrations
remain part of the separate release process.

## November 6 Google login regression

The previous backend release added `address_line`/`city` to profile models and
queried those profiles during account serialization. An isolated database at
profiles migration 0001 reproduces HTTP 500 for new Google signup and returning
login, even with no profile row. Applying the pending migration restores login,
account loading and existing profile reads without losing saved values.

Live read-only observations before this fix: root health 200, deliberately invalid
Google token 400, and `/api/v1/profiles/workers/0/` 500 with the same unexpected-error
message. These match the reproduced schema failure; live SQL logs were unavailable.
Browser inspection stopped because the tool could not verify the browser URL.

`npm run check:backend` now also exercises the public profile query using ID zero,
which cannot return a real profile. It requires the JSON 404 `Worker profile not
found.` and exits unsuccessfully otherwise. A passing root health check alone
does not establish schema readiness or successful real Google authentication.
