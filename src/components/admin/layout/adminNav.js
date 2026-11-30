import {
  BadgeCheck,
  Briefcase,
  CalendarCheck,
  Flag,
  LayoutDashboard,
  ScrollText,
  Settings,
  Tags,
  UserRound,
  Users,
  Wrench,
} from 'lucide-react'

export const DEFAULT_SECTION = 'dashboard'

export const NAV_GROUPS = [
  {
    label: ['Overview', 'جائزہ'],
    items: [{ key: 'dashboard', icon: LayoutDashboard, label: ['Dashboard', 'ڈیش بورڈ'] }],
  },
  {
    label: ['People', 'افراد'],
    items: [
      { key: 'users', icon: Users, label: ['Users', 'صارفین'] },
      { key: 'workers', icon: Wrench, label: ['Workers', 'ورکرز'] },
      { key: 'customers', icon: UserRound, label: ['Customers', 'کسٹمرز'] },
      {
        key: 'verification',
        icon: BadgeCheck,
        label: ['Verification', 'تصدیق'],
        badge: (stats) => stats?.workers.pending_verification,
      },
    ],
  },
  {
    label: ['Operations', 'کارروائیاں'],
    items: [
      {
        key: 'bookings',
        icon: CalendarCheck,
        label: ['Bookings', 'بکنگ'],
        badge: (stats) => stats?.bookings.open_cancel_requests,
      },
      { key: 'jobs', icon: Briefcase, label: ['Job listings', 'کام کی فہرست'] },
      { key: 'categories', icon: Tags, label: ['Categories', 'زمرے'] },
      { key: 'reports', icon: Flag, label: ['Chat reports', 'چیٹ رپورٹس'] },
    ],
  },
  {
    label: ['Site', 'ویب سائٹ'],
    items: [{ key: 'settings', icon: Settings, label: ['Settings', 'ترتیبات'] }],
  },
  {
    label: ['Security', 'سیکیورٹی'],
    items: [{ key: 'audit', icon: ScrollText, label: ['Audit log', 'آڈٹ لاگ'] }],
  },
]

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items)
export const sectionPath = (key) => (key === DEFAULT_SECTION ? '' : key)
export const resolveSection = (value) =>
  NAV_ITEMS.some((item) => item.key === value) ? value : DEFAULT_SECTION
