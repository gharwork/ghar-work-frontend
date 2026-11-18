import { BadgeCheck, Briefcase, CalendarCheck, RefreshCw, Tags, Users, Wrench } from 'lucide-react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { sectionPath } from '../layout/adminNav.js'
import PageHeader from '../shared/PageHeader.jsx'
import AttentionList from './AttentionList.jsx'
import RecentActivity from './RecentActivity.jsx'
import StatCard from './StatCard.jsx'
import StatusBreakdown from './StatusBreakdown.jsx'

const BOOKING_ORDER = ['PENDING_CONFIRMATION', 'IN_PROGRESS', 'CANCEL_REQUESTED', 'DONE', 'CANCELLED']
const LISTING_ORDER = ['OPEN', 'ASSIGNED', 'CLOSED', 'CANCELLED']

function DashboardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading dashboard">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-28 rounded-xl" />
      ))}
    </div>
  )
}

export default function DashboardSection({ stats, onNavigate }) {
  const copy = useCopy()
  const data = stats.data
  const open = (key) => () => onNavigate(sectionPath(key))
  const cards = data && [
    {
      key: 'users',
      icon: Users,
      label: copy('Total users', 'کل صارفین'),
      value: data.users.total,
      hint: copy(`${data.users.new_last_7_days} joined this week`, `اس ہفتے ${data.users.new_last_7_days} نئے`),
    },
    {
      key: 'workers',
      icon: Wrench,
      label: copy('Workers', 'ورکرز'),
      value: data.workers.total,
      hint: copy(`${data.workers.verified} verified`, `${data.workers.verified} تصدیق شدہ`),
    },
    {
      key: 'verification',
      icon: BadgeCheck,
      label: copy('Awaiting verification', 'تصدیق کے منتظر'),
      value: data.workers.pending_verification,
      hint: copy('Workers to review', 'جائزہ طلب ورکرز'),
      tone: data.workers.pending_verification ? 'warning' : 'default',
    },
    {
      key: 'jobs',
      icon: Briefcase,
      label: copy('Open jobs', 'کھلے کام'),
      value: data.job_listings.by_status.OPEN,
      hint: copy(`${data.job_listings.total} listings in total`, `کل ${data.job_listings.total} کام`),
    },
    {
      key: 'bookings',
      icon: CalendarCheck,
      label: copy('Active bookings', 'جاری بکنگ'),
      value: data.bookings.by_status.IN_PROGRESS,
      hint: copy(`${data.bookings.total} bookings in total`, `کل ${data.bookings.total} بکنگ`),
    },
    {
      key: 'categories',
      icon: Tags,
      label: copy('Active categories', 'فعال زمرے'),
      value: data.categories.active,
      hint: copy(`${data.categories.total} categories in total`, `کل ${data.categories.total} زمرے`),
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Dashboard', 'ڈیش بورڈ')}
        description={copy('A live summary of accounts, jobs and bookings.', 'اکاؤنٹس، کام اور بکنگ کا براہ راست خلاصہ۔')}
      >
        <Button variant="outline" busy={stats.loading} onClick={stats.retry}>
          {!stats.loading && <RefreshCw aria-hidden="true" />}
          {copy('Refresh', 'تازہ کریں')}
        </Button>
      </PageHeader>
      {stats.error && (
        <Card className="p-5">
          <ErrorNotice error={stats.error} onRetry={stats.retry} />
        </Card>
      )}
      {stats.loading && <DashboardSkeleton />}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ key, ...card }) => (
              <StatCard key={key} {...card} onOpen={open(key)} />
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <AttentionList data={data} onNavigate={onNavigate} />
            <StatusBreakdown
              title={copy('Bookings by status', 'بکنگ کی حالت')}
              counts={data.bookings.by_status}
              order={BOOKING_ORDER}
            />
            <StatusBreakdown
              title={copy('Job listings by status', 'کام کی حالت')}
              counts={data.job_listings.by_status}
              order={LISTING_ORDER}
            />
          </div>
          <RecentActivity entries={data.recent_activity} onViewAll={open('audit')} />
        </>
      )}
    </>
  )
}
