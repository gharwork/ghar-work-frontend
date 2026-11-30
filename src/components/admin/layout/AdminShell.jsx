import { lazy, Suspense, useEffect, useState } from 'react'
import { Menu, WifiOff } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { getStats } from '@/adminApi.js'
import { useCopy } from '@/Ui.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { fullName } from '../shared/format.js'
import WorkspaceSettings from '@/WorkspaceSettings.jsx'
import AdminSidebar from './AdminSidebar.jsx'
import { resolveSection } from './adminNav.js'

const SECTIONS = {
  settings: lazy(() => import('../settings/ThemeSettings.jsx')),
  dashboard: lazy(() => import('../dashboard/DashboardSection.jsx')),
  users: lazy(() => import('../users/UsersSection.jsx')),
  workers: lazy(() => import('../profiles/WorkersSection.jsx')),
  verification: lazy(() => import('../profiles/WorkersSection.jsx')),
  customers: lazy(() => import('../profiles/CustomersSection.jsx')),
  bookings: lazy(() => import('../bookings/BookingsSection.jsx')),
  jobs: lazy(() => import('../jobs/JobsSection.jsx')),
  categories: lazy(() => import('../categories/CategoriesSection.jsx')),
  reports: lazy(() => import('../reports/ReportsSection.jsx')),
  audit: lazy(() => import('../audit/AuditSection.jsx')),
}

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}

function SectionFallback() {
  return (
    <div className="grid gap-4" role="status" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}

export default function AdminShell({ user, section, onNavigate, onLogout, signingOut }) {
  const copy = useCopy()
  const online = useOnline()
  const [menuOpen, setMenuOpen] = useState(false)
  const stats = useRemote(getStats)
  const active = resolveSection(section)
  const Section = SECTIONS[active]
  const sidebar = (
    <AdminSidebar
      section={active}
      stats={stats.data}
      userName={fullName(user) || copy('Administrator', 'منتظم')}
      onSelect={(path) => {
        setMenuOpen(false)
        onNavigate(path)
      }}
    />
  )

  return (
    <div className="ui-scope flex min-h-dvh bg-background text-foreground">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-e bg-card lg:block">{sidebar}</aside>
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent side="start" closeLabel={copy('Close menu', 'مینو بند کریں')}>
          <DialogTitle className="sr-only">{copy('Admin menu', 'ایڈمن مینو')}</DialogTitle>
          <DialogDescription className="sr-only">
            {copy('Choose an admin section.', 'ایڈمن کا حصہ منتخب کریں۔')}
          </DialogDescription>
          {sidebar}
        </DialogContent>
      </Dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <button className="mx-4 mt-3 inline-flex w-fit items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-semibold lg:hidden"
          aria-label={copy('Open admin menu', 'ایڈمن مینو کھولیں')} onClick={() => setMenuOpen(true)}><Menu size={17} />{copy('Menu', 'مینو')}</button>
        {!online && (
          <p role="status" className="flex items-center gap-2 bg-warning-soft px-4 py-2 text-sm font-semibold text-warning lg:px-8">
            <WifiOff className="size-4" aria-hidden="true" />
            {copy('You are offline. Reconnect to load or save data.', 'آپ آف لائن ہیں۔ ڈیٹا کے لیے انٹرنیٹ جوڑیں۔')}
          </p>
        )}
        <main id="workspace-content" tabIndex={-1} className="mx-auto grid w-full max-w-7xl content-start gap-6 p-4 outline-none lg:p-8">
          <Suspense fallback={<SectionFallback />}>
            <Section
              key={active}
              user={user}
              stats={stats}
              queue={active === 'verification'}
              onNavigate={onNavigate}
              onChanged={stats.retry}
            />
            {active === 'settings' && <WorkspaceSettings embedded user={user} onSession={onLogout} signingOut={signingOut} />}
          </Suspense>
        </main>
      </div>
    </div>
  )
}
