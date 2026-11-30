export const AUDIT_ACTIONS = {
  THEME_UPDATED: ['updated colors for', 'نے رنگ تبدیل کیے', 'Site colors updated', 'ویب سائٹ کے رنگ تبدیل کیے گئے'],
  USER_ACTIVATED: ['activated the account of', 'نے اکاؤنٹ فعال کیا:', 'Account activated', 'اکاؤنٹ فعال'],
  USER_DEACTIVATED: ['deactivated the account of', 'نے اکاؤنٹ غیر فعال کیا:', 'Account deactivated', 'اکاؤنٹ غیر فعال'],
  WORKER_VERIFIED: ['verified worker', 'نے ورکر کی تصدیق کی:', 'Worker verified', 'ورکر کی تصدیق'],
  WORKER_UNVERIFIED: ['removed verification from', 'نے تصدیق ہٹائی:', 'Verification removed', 'تصدیق ہٹائی گئی'],
  PROFILE_UPDATED: ['updated the profile of', 'نے پروفائل تبدیل کیا:', 'Profile updated', 'پروفائل تبدیل'],
  PROFILE_DELETED: ['deleted the profile of', 'نے پروفائل حذف کیا:', 'Profile deleted', 'پروفائل حذف'],
  CATEGORY_CREATED: ['created category', 'نے زمرہ بنایا:', 'Category created', 'زمرہ بنایا گیا'],
  CATEGORY_UPDATED: ['updated category', 'نے زمرہ تبدیل کیا:', 'Category updated', 'زمرہ تبدیل'],
  JOB_CANCELLED: ['removed job listing', 'نے کام ہٹایا:', 'Job listing removed', 'کام ہٹایا گیا'],
  CANCEL_REQUEST_APPROVED: ['approved cancellation of', 'نے منسوخی منظور کی:', 'Cancellation approved', 'منسوخی منظور'],
  CANCEL_REQUEST_REJECTED: ['rejected cancellation of', 'نے منسوخی مسترد کی:', 'Cancellation rejected', 'منسوخی مسترد'],
}

export const AUDIT_TARGETS = {
  SITE_THEME: ['Site colors', 'ویب سائٹ کے رنگ'],
  USER: ['User', 'صارف'],
  WORKER_PROFILE: ['Worker profile', 'ورکر پروفائل'],
  CUSTOMER_PROFILE: ['Customer profile', 'کسٹمر پروفائل'],
  CATEGORY: ['Category', 'زمرہ'],
  JOB_LISTING: ['Job listing', 'کام'],
  BOOKING: ['Booking', 'بکنگ'],
}

export function actionLabel(copy, action) {
  const entry = AUDIT_ACTIONS[action]
  return entry ? copy(entry[0], entry[1]) : action
}

export function actionTitle(copy, action) {
  const entry = AUDIT_ACTIONS[action]
  return entry ? copy(entry[2], entry[3]) : action
}

export function targetLabel(copy, target) {
  const entry = AUDIT_TARGETS[target]
  return entry ? copy(...entry) : target
}
