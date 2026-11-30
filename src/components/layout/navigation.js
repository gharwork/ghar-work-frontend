const MEMBER_ROLES = ['CUSTOMER', 'WORKER']
const id = '[1-9]\\d*'
const patterns = {
  messages: new RegExp(`^messages(?:/t?${id})?$`),
  jobs: new RegExp(`^jobs(?:/(?:${id}|new(?:/${id})?))?$`),
  bookings: new RegExp(`^bookings(?:/${id})?$`),
  browse: new RegExp(`^browse/${id}$`),
  worker: new RegExp(`^worker/${id}$`),
}

export function normalizeTab(value, role) {
  if (patterns.messages.test(value)) return MEMBER_ROLES.includes(role) ? value : 'home'
  if (patterns.jobs.test(value)) {
    if (role === 'WORKER') return value.startsWith('jobs/new') ? 'jobs' : value
    return ['CUSTOMER', 'ADMIN'].includes(role) ? value : 'home'
  }
  if (patterns.bookings.test(value)) return role ? value : 'home'
  if (patterns.browse.test(value)) return role === 'CUSTOMER' ? value : 'home'
  if (['services', 'verification', 'contact'].includes(value)) return role === 'WORKER' ? value : 'home'
  return ['home', 'account', 'settings'].includes(value) || patterns.worker.test(value) ? value : 'home'
}

export function selectedSection(tab) {
  if (tab === 'contact') return 'account'
  const section = tab.split('/')[0]
  return ['browse', 'worker'].includes(section) ? 'home' : section
}

export function navItems(user, copy, badges = {}) {
  if (!user) return [
    { key: 'home', label: copy('Home', 'ہوم'), icon: 'home' },
    { key: 'account', label: copy('My account', 'میرا اکاؤنٹ'), icon: 'user' },
    { key: 'settings', label: copy('Settings', 'ترتیبات'), icon: 'settings' },
  ]
  const settings = { key: 'settings', label: copy('Settings', 'ترتیبات'), icon: 'settings' }
  const messages = { key: 'messages', label: copy('Messages', 'پیغامات'), icon: 'chat' }
  if (user.role_key === 'WORKER') return [
    { key: 'home', label: copy('Dashboard', 'ڈیش بورڈ'), icon: 'home' },
    { key: 'jobs', label: copy('Customer jobs', 'کسٹمر کے کام'), mobileLabel: copy('Jobs', 'کام'), icon: 'search', badge: badges.jobs },
    { key: 'services', label: copy('My services', 'میری سروسز'), mobileLabel: copy('Services', 'سروسز'), icon: 'tool' },
    messages,
    { key: 'bookings', label: copy('My hires', 'میرے ہائرز'), mobileLabel: copy('Hires', 'ہائرز'), icon: 'calendar' },
    { key: 'account', label: copy('My profile', 'میرا پروفائل'), mobileLabel: copy('Profile', 'پروفائل'), icon: 'user' },
    { key: 'verification', label: copy('Verification', 'تصدیق'), icon: 'shield' },
    settings,
  ]
  if (user.role_key === 'ADMIN') return [
    { key: 'home', label: copy('Overview', 'جائزہ'), icon: 'home' },
    { key: 'jobs', label: copy('All jobs', 'تمام کام'), icon: 'tool' },
    { key: 'bookings', label: copy('Bookings', 'بکنگ'), icon: 'calendar' },
    { key: 'account', label: copy('My account', 'میرا اکاؤنٹ'), icon: 'user' },
    settings,
  ]
  return [
    { key: 'home', label: copy('Find a professional', 'ماہر تلاش کریں'), mobileLabel: copy('Home', 'ہوم'), icon: 'home' },
    { key: 'jobs', label: copy('My jobs', 'میرے کام'), mobileLabel: copy('Jobs', 'کام'), icon: 'bookmark' },
    messages,
    { key: 'bookings', label: copy('My hires', 'میرے ہائرز'), mobileLabel: copy('Hires', 'ہائرز'), icon: 'calendar' },
    { key: 'account', label: copy('My account', 'میرا اکاؤنٹ'), mobileLabel: copy('Account', 'اکاؤنٹ'), icon: 'user' },
    settings,
  ]
}

export function workspaceLabel(user, copy) {
  if (user?.role_key === 'WORKER') return copy('Worker workspace', 'ورکر اسٹوڈیو')
  return copy('Your workspace', 'آپ کی ورک اسپیس')
}
