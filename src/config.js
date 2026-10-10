// Backend + Google configuration.
// NOTE: UI/text ko kuch nahi chera — yeh sirf backend wiring ke liye hai.

// Develop backend. Yeh URL API docs + backend ke ALLOWED_HOSTS dono se match karta hai.
export const BASE_URL = 'https://ghar-work-backend-develop.vercel.app'

// Google OAuth Client ID (".apps.googleusercontent.com" par khatam hota hai).
// Do me se koi ek jagah paste karein:
//   1) Yahan neeche quotes ke andar, YA
//   2) project root me ek .env file bana kar:  VITE_GOOGLE_CLIENT_ID=xxxxx
// (.env badalne ke baad `npm run dev` dobara chalana padta hai.)
export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
