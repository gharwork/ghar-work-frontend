import { useEffect } from 'react'
import { listCategories } from '@/api.js'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import Pagination from '@/components/admin/shared/Pagination.jsx'
import {
  CityFilter,
  FilterBar,
  MoneyFilter,
  RadiusFilter,
  SelectFilter,
  TextFilter,
} from '@/components/luxe/FilterBar.jsx'
import Hero from '@/components/luxe/Hero.jsx'
import { CardGridSkeleton, Chip, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { useListing } from '@/components/luxe/useListing.js'
import { searchMarketJobs } from '@/marketApi.js'
import { media } from '@/media.js'
import JobMarketCard from './JobMarketCard.jsx'
import { markJobsSeen } from './newJobs.js'

const DEFAULTS = { category: '', city: '', radius_km: '', min_budget: '', sort: 'newest', mine: false, search: '' }

export default function JobMarketPage({ user, profile, onNavigate }) {
  const copy = useCopy()
  const hasLocation = profile?.latitude != null && profile?.longitude != null
  const categories = useRemote((signal) => listCategories(signal), [])
  const list = useListing(searchMarketJobs, DEFAULTS)
  const total = list.pagination?.count ?? 0
  useEffect(() => markJobsSeen(user.id), [user.id])
  const sorts = [
    ['newest', copy('Sort: newest', 'ترتیب: تازہ ترین')],
    ...(hasLocation ? [['nearest', copy('Nearest first', 'قریب ترین پہلے')]] : []),
    ['budget_high', copy('Highest budget', 'زیادہ بجٹ')],
  ]

  return (
    <div className="ui-scope grid gap-6 pb-10">
      <Hero
        eyebrow={copy('Customer jobs', 'کسٹمر کے کام')}
        title={copy('Work that is waiting for you.', 'کام جو آپ کا منتظر ہے۔')}
        description={copy(
          'Customers post what they need. Open a job and message the customer to win it.',
          'کسٹمر اپنی ضرورت پوسٹ کرتے ہیں۔ کام کھولیں اور کسٹمر کو پیغام بھیج کر حاصل کریں۔'
        )}
        image={media.jobsHero}
        icon="tool"
      />

      <FilterBar
        isFiltered={list.isFiltered}
        onReset={list.reset}
        summary={
          list.loading
            ? copy('Searching…', 'تلاش جاری ہے…')
            : copy(`${total} open job${total === 1 ? '' : 's'}`, `${total} کھلے کام`)
        }
      >
        <SelectFilter
          label={copy('Category', 'کیٹیگری')}
          value={list.draft.category}
          onChange={(value) => list.setFilter('category', value)}
          options={[
            ['', copy('All categories', 'تمام کیٹیگریز')],
            ...(categories.data || []).map((category) => [String(category.id), category.service_name]),
          ]}
        />
        <CityFilter value={list.draft.city} onChange={(value) => list.setFilter('city', value)} />
        <MoneyFilter
          label={copy('Min budget (Rs)', 'کم از کم بجٹ')}
          placeholder={copy('Min budget', 'کم از کم بجٹ')}
          value={list.draft.min_budget}
          onChange={(value) => list.setFilter('min_budget', value)}
        />
        <SelectFilter
          label={copy('Sort by', 'ترتیب')}
          value={list.draft.sort}
          onChange={(value) => list.setFilter('sort', value)}
          options={sorts}
        />
        <TextFilter
          label={copy('Search', 'تلاش')}
          placeholder={copy('Search jobs…', 'کام تلاش کریں…')}
          value={list.draft.search}
          onChange={(value) => list.setFilter('search', value)}
        />
        <RadiusFilter
          available={hasLocation}
          value={list.draft.radius_km}
          onChange={(value) => list.setFilter('radius_km', value)}
        />
        <div>
          <Chip active={list.draft.mine} className="h-8 px-3" onClick={() => list.setFilter('mine', !list.draft.mine)}>
            {copy('My services only', 'صرف میری سروسز')}
          </Chip>
        </div>
      </FilterBar>

      <ErrorPanel error={list.error} onRetry={list.retry} />
      {list.loading && <CardGridSkeleton />}
      {!list.loading && !list.error && !list.rows.length && (
        <EmptyPanel
          icon="search"
          title={copy('No open jobs match right now', 'اس وقت کوئی کام نہیں ملا')}
          description={copy(
            'Widen your filters or check back soon. New jobs appear here as customers post them.',
            'فلٹرز وسیع کریں یا کچھ دیر بعد دیکھیں۔ کسٹمر کے نئے کام یہاں آتے ہیں۔'
          )}
          action={list.isFiltered ? copy('Clear filters', 'فلٹرز صاف کریں') : undefined}
          onAction={list.reset}
        />
      )}
      {!list.loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.rows.map((job, index) => (
            <JobMarketCard key={job.id} job={job} index={index} onOpen={() => onNavigate(`jobs/${job.id}`)} />
          ))}
        </div>
      )}
      {!list.loading && list.rows.length > 0 && (
        <div className="rounded-2xl border bg-card">
          <Pagination page={list.page} pagination={list.pagination} onPage={list.setPage} />
        </div>
      )}
    </div>
  )
}
