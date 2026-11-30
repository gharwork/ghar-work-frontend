// Keep credentials, accounts and bookings on the API paired with the published site.
const developmentApi = 'https://ghar-work-backend-develop.vercel.app'
const productionApi = 'https://ghar-work-backend.vercel.app'
const hostedApis = {
  'gharwork.vercel.app': productionApi,
  'gharwork-dev.vercel.app': developmentApi,
}
export const BASE_URL = (hostedApis[globalThis.location?.hostname] ||
  import.meta.env.VITE_API_BASE_URL || developmentApi).replace(/\/$/, '')
export const PRODUCTION_API = BASE_URL === productionApi
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
// Select a contract explicitly; writes never retry under a different route/schema.
export const DOCUMENTED_API = !PRODUCTION_API && import.meta.env.VITE_API_CONTRACT === 'documented'
export const API_PATHS = {
  roles: DOCUMENTED_API ? '/roles/roles/' : '/roles/',
  categories: DOCUMENTED_API ? '/categories/service-categories/' : '/categories/',
  phone: DOCUMENTED_API ? '/phone/' : '/auth/phone/',
  customers: DOCUMENTED_API ? '/profiles/customer/' : '/profiles/customers/',
  workers: DOCUMENTED_API ? '/profiles/worker/' : '/profiles/workers/',
}
// Proposals (worker quotes on a job) are hidden for now. Set VITE_PROPOSALS=on
// in .env to show the proposals tab, "Send proposal" form and approve flow again.
export const PROPOSALS_ENABLED = import.meta.env.VITE_PROPOSALS === 'on'
export const SELF_PROFILE_PATHS = {
  CUSTOMER: import.meta.env.VITE_CUSTOMER_SELF_PROFILE_PATH || (DOCUMENTED_API ? API_PATHS.customers : ''),
  WORKER: import.meta.env.VITE_WORKER_SELF_PROFILE_PATH || (DOCUMENTED_API ? API_PATHS.workers : ''),
}

// Google OAuth Client ID (ends with ".apps.googleusercontent.com").
// Client ID PUBLIC hota hai (browser bundle me waise bhi aata hai) — isliye yahan
// default ke taur par rakha hai taake clone karne wale dost ko koi .env/variable
// banane ki zaroorat na pade; clone -> npm install -> npm run dev, bas chal jayega.
// Override karna ho to .env me GOOGLE_CLIENT_ID set kar do.
export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '155302417842-s268upcj7ffthelu93577pjik29lv13g.apps.googleusercontent.com'
