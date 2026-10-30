# Backend work needed to complete live GharWork integration

Frontend workspace: `D:\Ghar.work`, branch `develop`.
Target: `https://ghar-work-backend-develop.vercel.app`.
No production deployment or backend edits are included.

Latest live check: **October 30, 2026, 10:53 UTC**. After the user's Supabase
resume, `GET /` returned 200 with a connected database, and roles/categories
returned 200. The database outage below is resolved; retain it as diagnostic
history rather than an instruction to reset credentials. Remaining work is
contract confirmation, owner-profile discovery and authenticated acceptance.

## 1. Verify database recovery after Supabase resume

Read-only checks on October 30, 2026 found:

- `GET /` returned HTTP 503, `status: unhealthy`, database `disconnected`.
- The database failure reports a Supabase pooler `tenant/user not found` error.
- `GET /api/v1/roles/` and `/api/v1/categories/` returned JSON HTTP 500.
- Protected auth, profile, job and booking routes returned JSON HTTP 401
  without a bearer token. This establishes route presence, not working database
  operations with a valid user.

The user reported that Supabase was paused and resumed it during this task.
The initial pooler error is therefore not proof of permanently incorrect
credentials. Allow the resume to settle and repeat the checks; if health remains
503, redeploy/restart the develop backend to replace stale connections and check
its database settings and deployment logs. Do not rotate working credentials
solely because the earlier paused-project probe failed.

Check that the Supabase project still exists and is active, and verify the
deployment's database host, pooler username/project reference, database name,
password, connection mode and SSL against that project's current connection
settings. Do not send credentials to the frontend or in chat. Apply any pending
migrations after connectivity is restored. Recheck health (200, connected),
roles and categories (200) before testing real sign-in.

The public health endpoint currently reveals connection diagnostics. Return a
generic unavailable status publicly and keep detailed connection errors in logs.
The frontend availability notice never renders those database details.

## 2. Agree on one deployed API contract

The pasted documentation and develop deployment use different paths:

| Resource | Live develop path | Pasted documentation path |
| --- | --- | --- |
| Roles | `/api/v1/roles/` | `/api/v1/roles/roles/` |
| Categories | `/api/v1/categories/` | `/api/v1/categories/service-categories/` |
| Phone sign-in | `/api/v1/auth/phone/...` | `/api/v1/phone/...` |
| Customer profiles | `/api/v1/profiles/customers/` | `/api/v1/profiles/customer/` |
| Worker profiles | `/api/v1/profiles/workers/` | `/api/v1/profiles/worker/` |
| Admin accounts | `/api/v1/users/` | Complete documentation was not supplied |

Documented catalogue/profile/phone paths returned HTTP 404 during the checks.
The frontend defaults to `VITE_API_CONTRACT=develop` and retains verified live
paths. `documented` is an explicit opt-in once the backend owner deploys and
confirms that contract. Writes do not fall back or retry with alternate schemas.
Phone linking always uses authenticated `/auth/phone/...` and `phone_link`.

Confirm the worker write field: the older backend source accepts numeric IDs in
`categories`, while the supplied documentation says `category_ids`. Develop mode
currently sends `categories`; documented mode sends `category_ids`. Responses
must return category objects. Provide the complete worker/admin and jobs/booking
request/response documentation; authenticated schemas were not verifiable while
the database was down. Confirm whether area/city and both names are required;
the forms now collect them and optional Places data is never invented.

## 3. Make saved profiles discoverable for their owner

Add an authenticated owner-only GET for each current profile, for example:

- `GET /api/v1/profiles/customers/me/`
- `GET /api/v1/profiles/workers/me/`

Return the normal success envelope with a single profile, or a normal JSON 404
when the user has no profile. These proposed paths currently return HTTP 404;
they are not enabled by default. Once implemented, configure
`VITE_CUSTOMER_SELF_PROFILE_PATH` and `VITE_WORKER_SELF_PROFILE_PATH` accordingly.

An alternative is to include nullable `customer_profile_id` / `worker_profile_id`
in `/auth/me/`, with an unambiguous profile-exists indicator. A returning user on
a new device cannot reliably recover a saved profile without this backend data.
The frontend can use embedded IDs, its account-specific saved profile reference,
or profiles embedded in the user's own paginated bookings/jobs/proposals. It
never enumerates profile IDs. If none of these works, manual ID recovery remains
available; removing that fallback requires the owner lookup above.

Profile creation should be an idempotent upsert per user/role with a database
uniqueness constraint. Re-submitting must not create another profile. Deletion
should define how active jobs/bookings are handled and return a clear conflict
when deletion would leave invalid records. Deleting a profile keeps its account
and permanent role.

## 4. Confirm job, proposal and booking contracts

The existing frontend is connected to these develop route families. Its browser
checks use fixtures; the backend must confirm the actual authenticated responses:

- Customer listings: list, create, detail, partial update, whole-job cancellation
  and proposal list under `/customer/job-listings/`.
- Worker listings: distance/category filtering and proposal submission under
  `/worker/job-listings/`; proposal list/withdrawal under `/worker/proposals/`.
- Proposal approval: `/customer/proposals/{id}/approve/` returns the created
  booking, including its `id` so the frontend can navigate to it.
- Booking list/detail: `/bookings/`, including participant profiles, price
  snapshot, listing ID, status history and cancellation waiting time if supplied.
- `GET /bookings/{id}/available-actions/` returns
  `{ "actions": ["accept", "decline", "cancel", "resolve_cancel_request", "complete"] }`
  with only the actions currently allowed for this actor/status.
- Booking writes: `accept/`, `decline/` (optional `note`), `complete/`, `cancel/`
  (`reason`, and customer `reopen_listing`), `cancel-request/resolve/`
  (`decision: APPROVE|REJECT`, optional `note`).

Approval, acceptance, cancellation and completion must be transactional, validate
ownership/roles on the server and prevent duplicate active bookings or repeated
completion counters. Return HTTP 409 for stale state. Specify the effect of
declining, changing worker, cancelling the entire job and resolving a worker's
cancellation request. Confirm the single-proposal/withdrawal rules and booking
history/counter fields. Without that contract, mocked passing tests establish
frontend wiring rather than live end-to-end correctness.

## 5. Finish browser authentication configuration

Allow the exact local/hosted frontend origins through CORS, including the origin
used by `npm run dev`. Permit authorization/content-type headers and the required
methods. Add those same browser origins to the Google OAuth client's JavaScript
origins; use the same public client ID audience on the backend. The public client
ID is not a client secret. A Google Maps JavaScript/Places key is optional and
must be restricted to frontend origins; manual addresses and device geolocation
work without it. Maps search needs a configured `VITE_GOOGLE_MAPS_API_KEY`.

Refresh must rotate and return both tokens in the documented response envelope.
Session expiry, inactive accounts and field validation must return consistent
HTTP status codes and JSON envelopes. Cross-tab refresh uses Web Locks where
available; unsupported browsers retain per-tab single-flight refresh. Server
support for safe refresh rotation/grace would further protect concurrent clients.

## 6. Protect public worker responses

Confirm an unauthenticated worker-detail route for share links, or provide a
dedicated public serializer/endpoint. Public responses must omit CNIC, precise
street address, coordinates and private account/contact identifiers. UI masking
alone cannot protect information in the API response. Admin writes must reject
non-admin users regardless of the frontend route guard. Owner profile edits must
not accept `is_verified_worker` or account activity/role changes.

## 7. Product features that need additional backend APIs

No complete contract was supplied for worker directory/search, favourites, chat,
notifications, payments/refunds, earnings/withdrawals, ratings/reviews, passkeys,
worker availability or verification-document uploads. These are separate backend
deliverables if required for the product. Provide for each: endpoint paths,
authorization/ownership, schemas, pagination, validation/status rules and any
realtime or external-provider configuration. Prototype components for these
features remain inactive; they do not report fake successful transactions.

## Acceptance before calling the product live-complete

1. Health, roles and categories work against the actual develop database.
2. CORS and Google OAuth origins match the frontend URL.
3. An authorized test account completes Google and phone sign-in, role setup,
   owner profile restoration, edit, linking, refresh and logout on a new device.
4. Customer/worker test accounts complete job -> proposal -> approval -> booking
   acceptance -> completion, plus decline/cancel/resolve and stale-state cases.
5. Admin test accounts exercise account status and worker verification; ordinary
   users cannot call these operations.
6. Public worker JSON contains no private identity or precise location data.

Run `npm run check:backend` for safe unauthenticated GET/CORS observations. It
does not request OTPs, create accounts or mutate jobs/bookings/admin records.
