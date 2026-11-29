export function chatError(error, copy) {
  const code = `${error?.code || ''} ${error?.message || ''}`
  if (/chat_blocked/.test(code)) return copy('This conversation is blocked.', 'یہ گفتگو بلاک ہے۔')
  if (/chat_thread_limit/.test(code) || error?.status === 429)
    return copy('You have started many new chats today. Please try again tomorrow.', 'آج آپ نے کافی نئی گفتگو شروع کی ہیں۔ کل دوبارہ کوشش کریں۔')
  if (/chat_verification_required/.test(code))
    return copy('Only verified professionals can message customers. Complete your verification first.', 'صرف تصدیق شدہ ماہرین کسٹمر کو پیغام بھیج سکتے ہیں۔ پہلے تصدیق مکمل کریں۔')
  if (/chat_job_closed/.test(code)) return copy('This job is no longer open.', 'یہ کام اب دستیاب نہیں۔')
  if (/not_configured|authority/.test(code) || error?.status === 503)
    return copy('Messaging is temporarily unavailable. Please try again shortly.', 'پیغام رسانی عارضی طور پر دستیاب نہیں۔')
  return copy('The chat could not be opened. Please try again.', 'گفتگو نہیں کھل سکی۔ دوبارہ کوشش کریں۔')
}
