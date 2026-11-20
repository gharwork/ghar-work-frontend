// Explicit hosted acceptance still uses local synthetic GharWork accounts/DB.
process.env.MUVLK_REMOTE = '1'
await import('./muvlk-browser.mjs')
