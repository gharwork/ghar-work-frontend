# Messages and calling UI

Historical preview documentation. As of November 6, the default Messages flow
uses the real SDK integration described in `MUVLK_INTEGRATION.md`. Set
`VITE_CHAT_MODE=preview` to run the sample interface described below.

The `#messages` route is available to authenticated `CUSTOMER` and `WORKER`
accounts. It is a frontend preview, using the existing workspace shell, palette,
shared dialogs, typography, theme and language preferences. It does not connect
people or mutate real bookings. The interface labels sample data and preview
calls explicitly.

## Included flows

- Customer conversations with service providers; provider conversations with
  customers. Each contact has distinct messages, service context and drafts.
- Search by contact/service/latest message, unread and archived filters, pinning,
  muting, archiving/unarchiving and starting a new sample conversation.
- Multiline messages, Enter to send, Shift+Enter for a new line, emoji and replies.
- JPG, PNG, WebP, GIF, PDF and text attachments up to 10 MB; pending previews,
  removal, image viewer, downloads and shared-file list.
- Fare breakdowns for labour/service and visits; accept/decline incoming offers,
  counter-offers, pending outgoing offers and superseded offer history. Only the
  recipient can accept an offer; agreement never creates or charges a booking.
- Manual location messages and visit-time suggestions, without changing the
  account address or booking schedule.
- Audio/video preview: ringing, incoming accept/decline, connected timer, mute,
  speaker, camera toggle, audio-to-video switch, expansion, end summary and
  call history. No media permissions or external calls are requested.
- Three-column desktop layout, optional details pane, mobile conversation and
  details screens, English/Urdu, dark mode and reduced motion.

## State and component boundaries

`chatModel.js` owns sample data and the account-scoped in-memory state hook.
`AppScreen.jsx` holds that state so messages, drafts, files and call history
survive workspace navigation. Reload/sign-out clears it. No content is saved in
local/session storage, sent to the backend or restored from old prototype drafts.
Object URLs are revoked for removed pending files and when the workspace ends.

`ChatScreen.jsx` composes the inbox and conversation and manages local actions.
`ChatComposer.jsx`, `ChatMessages.jsx`, `ChatDetails.jsx`, `ChatDialogs.jsx` and
`ChatCall.jsx` separate the composer, message types, details/history, forms and
call lifecycle. `ChatIcon.jsx` extends the existing outline icon style. All chat
styles are scoped in the lazy-loaded `chat.css`.

## Live integration still needed

The backend owner must define authorized conversation membership tied to jobs
or bookings, message history/pagination, unread/read receipts, ordering,
attachment upload/download authorization and delivery/retry semantics. Fare
offer revisions, acceptance and any effect on bookings need explicit business
rules before integration. UI preview IDs are not server IDs.

Calling needs signaling, call permissions, presence, WebRTC/media transport,
connection/reconnection errors and call history contracts. The current timer,
camera tile and controls are simulated; no remote media or microphone capture
exists. Sample online/verification indicators are not assertions about real
users. Replace the preview model and disclosures together when live contracts
are implemented and verified; do not reinterpret preview records as real data.

## Verification

Run `npm run build`, `npm test`, `npm run test:browser` and `npm run test:chat`.
Browser scripts expect an isolated server at `http://127.0.0.1:5187`, an available
Playwright module via `QA_PLAYWRIGHT_MODULE`, and Edge (or `QA_BROWSER_PATH`).
They mock the backend and do not send OTPs, messages or booking writes.

The chat checks cover data isolation, drafts across navigation, unread/search/
archive, offer ownership and totals, replies, attachments and URL lifetime,
location/time cards, call controls/history, new conversations, role gates and
responsive widths from 320 to 1920 pixels. Screenshots include customer/provider
desktop, mobile list/thread, fare dialog, audio/video calls and Urdu dark mode.
Results are in ignored `artifacts/ui/chat-browser-results.json`.
