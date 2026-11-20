# Hosted SDK chat setup

## Current verified state - November 20, 2026

- The supplied key is accepted by the account API with the required permissions.
- The user added the matching console/Render environments. The registry is now
  configured and enforces authentication (HTTP 401 for an unauthenticated request).
- Render accepts the SDK app/key. Temporary session creation, registry read,
  enrollment at https://gharwork-dev.vercel.app, and session revocation all pass.
- The actual Django backend passes hosted authentication and registry-read checks.
- Local http://localhost:5173 and http://127.0.0.1:5188 origins were rejected with
  HTTP 403. Add http://localhost:5173 to this app's SDK Allowed origins for the
  hosted local-browser acceptance run. Production enrollment already works.
- Previous local verification passed 122 backend tests, 35 frontend tests, the
  production build, and all 15 real two-browser chat scenarios. Hosted browser
  messaging/calls/files remains pending until the local origin is approved.

## Matching provider environment files

Existing files under D:/MuvlkSecrets/muvlk-call-ui/.local/sdk-integration contain
the matching private registry secret. Import them through the service environment
settings; do not copy the secret into GharWork's frontend or committed files.

On **Muvlk's Vercel website project**, import console.env and redeploy:

```dotenv
MUVLK_INTEGRATION_ENABLED=1
MUVLK_INTEGRATION_CONTROL_ORIGIN=https://muvlk.onrender.com
MUVLK_INTEGRATION_REGISTRY_SECRET=<value from console.env>
```

On **Muvlk's Render signaling service**, import render.env and redeploy:

```dotenv
MUVLK_INTEGRATION_ENABLED=1
MUVLK_INTEGRATION_REGISTRY_URL=https://muvlk.vercel.app/api/integration-registry
MUVLK_INTEGRATION_REGISTRY_SECRET=<the same value from render.env>
TRUST_PROXY=1
MAX_ROOM_PEERS=10
```

Keep the projects' other existing environment values. Select the environment
that actually serves muvlk.vercel.app and muvlk.onrender.com. The signaling
process refreshes the console registry every 15 seconds and fails closed when
registry refresh is unavailable. A healthy unauthenticated registry request
returns 401; its successful registry response is private to Render.

In the Muvlk developer console, confirm the supplied key's SDK registration is
active with its matching app ID, at least two device slots, and exact allowed
origins. GharWork uses https://gharwork-dev.vercel.app; hosted local verification
uses http://localhost:5173. No paths, trailing slashes, or wildcards are accepted.

## Verification

From D:/Ghar.work:

```powershell
node scripts/check-muvlk-registration.mjs
npm.cmd run check:chat:hosted
npm.cmd run test:chat:hosted
```

The first command retains only status/permissions, excluding account identity.
The second creates and revokes a synthetic short-lived SDK session. The third
uses the actual hosted Muvlk authority with synthetic GharWork accounts and a
local disposable database. It tests messages/files/calls and revokes its created
sessions on exit; it never restarts a hosted service. Keys stay in the backend's
ignored .env. The frontend/build processes do not receive the backend API key.

Hosted verification does not deploy GharWork. Its Vercel backend environment,
migrations, frontend/backend release, PostgreSQL and two-network TURN acceptance
remain release steps. Chat files/calls require both participants in the same
conversation; encrypted text can be saved with the recipient absent after both
devices enroll. History retention remains 30 days.

Current provider evidence: artifacts/muvlk/hosted-registration-1795169517990.json, artifacts/muvlk/hosted-preflight-1795169748902.json (production pass), artifacts/muvlk/hosted-preflight-1795170753837.json (localhost rejected). Historical evidence: artifacts/muvlk/hosted-registration-1795108259800.json,
artifacts/muvlk/hosted-preflight-1795108030231.json, and
artifacts/muvlk/run-1795107789280/results.json.
