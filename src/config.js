// Backend + Google configuration.
// NOTE: UI/text ko kuch nahi chera — yeh sirf backend wiring ke liye hai.

// Develop backend. Yeh URL API docs + backend ke ALLOWED_HOSTS dono se match karta hai.
export const BASE_URL = 'https://ghar-work-backend-develop.vercel.app'

// Google OAuth Client ID (ends with ".apps.googleusercontent.com").
// Client ID PUBLIC hota hai (browser bundle me waise bhi aata hai) — isliye yahan
// default ke taur par rakha hai taake clone karne wale dost ko koi .env/variable
// banane ki zaroorat na pade; clone -> npm install -> npm run dev, bas chal jayega.
// Override karna ho to .env me GOOGLE_CLIENT_ID set kar do.
export const GOOGLE_CLIENT_ID =
  import.meta.env.GOOGLE_CLIENT_ID ||
  '155302417842-s268upcj7ffthelu93577pjik29lv13g.apps.googleusercontent.com'
