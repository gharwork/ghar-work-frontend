import { ArrowLeft } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import Pagination from '@/components/admin/shared/Pagination.jsx'
import {
  CityFilter,
  FilterBar,
  MoneyFilter,
  RadiusFilter,
  SelectFilter,
} from '@/components/luxe/FilterBar.jsx'
import { Eyebrow } from '@/components/luxe/Hero.jsx'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { useListing } from '@/components/luxe/useListing.js'
import { isMissingRoute, listCategories } from '@/api.js'
import { listDirectoryCategories, searchWorkers } from '@/marketApi.js'
import WorkerCard from './WorkerCard.jsx'

const orCatalogue = (signal) => (error) => {
  if (!isMissingRoute(error)) throw error
  return listCategories(signal)
}

const DEFAULTS = { city: '', radius_km: '', min_price: '', max_price: '', sort: 'recommended' }

export default function CategoryPage({ categoryId, profile, canPost, onNavigate }) {
  const copy = useCopy()
  const hasLocation = profile?.latitude != null && profile?.longitude != null
  const origin = hasLocation ? { latitude: profile.latitude, longitude: profile.longitude } : {}
  const categories = useRemote((signal) => listDirectoryCategories(signal).catch(orCatalogue(signal)), [])
  const category = categories.data?.find((item) => String(item.id) === String(categoryId))
  const list = useListing(searchWorkers, { ...DEFAULTS, sort: hasLocation ? 'nearest' : DEFAULTS.sort }, { category: categoryId, ...origin })
  const invalidRange =
    list.draft.min_price && list.draft.max_price && Number(list.draft.min_price) > Number(list.draft.max_price)
  const total = list.pagination?.count ?? 0
  const unavailable = isMissingRoute(list.error)
  const sorts = [
    ['recommended', copy('Sort: recommended', 'ترتیب: تجویز کردہ')],
    ...(hasLocation ? [['nearest', copy('Nearest first', 'قریب ترین پہلے')]] : []),
    ['price_low', copy('Price: low to high', 'قیمت: کم سے زیادہ')],
    ['price_high', copy('Price: high to low', 'قیمت: زیادہ سے کم')],
    ['experience', copy('Most experienced', 'زیادہ تجربہ کار')],
  ]

  return (
    <div className="ui-scope grid gap-6 pb-10">
      <header className="lx-rise grid gap-3">
        <div>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('home')}>
            <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
            {copy('All services', 'تمام سروسز')}
          </Button>
        </div>
        <Eyebrow>{copy('Professionals', 'ماہرین')}</Eyebrow>
        <h1 className="font-display text-[32px] leading-tight font-bold tracking-tight sm:text-[40px]">
          {category?.service_name || copy('Service', 'سروس')}
        </h1>
        <p className="max-w-[60ch] text-sm text-muted-foreground">
          {copy(
            'Filter by area and price, then open a profile to call or chat.',
            'علاقے اور قیمت سے فلٹر کریں، پھر پروفائل کھول کر کال یا چیٹ کریں۔'
          )}
        </p>
      </header>

      <FilterBar
        isFiltered={list.isFiltered}
        onReset={list.reset}
        summary={
          list.loading
            ? copy('Searching…', 'تلاش جاری ہے…')
            : copy(`${total} professional${total === 1 ? '' : 's'} found`, `${total} ماہرین ملے`)
        }
      >
        <CityFilter value={list.draft.city} onChange={(value) => list.setFilter('city', value)} />
        <MoneyFilter
          label={copy('Min price (Rs)', 'کم از کم قیمت')}
          placeholder={copy('Min Rs', 'کم از کم')}
          value={list.draft.min_price}
          onChange={(value) => list.setFilter('min_price', value)}
        />
        <MoneyFilter
          label={copy('Max price (Rs)', 'زیادہ سے زیادہ قیمت')}
          placeholder={copy('Max Rs', 'زیادہ سے زیادہ')}
          value={list.draft.max_price}
          onChange={(value) => list.setFilter('max_price', value)}
        />
        <SelectFilter
          label={copy('Sort by', 'ترتیب')}
          value={list.draft.sort}
          onChange={(value) => list.setFilter('sort', value)}
          options={sorts}
        />
        <RadiusFilter
          available={hasLocation}
          value={list.draft.radius_km}
          onChange={(value) => list.setFilter('radius_km', value)}
        />
      </FilterBar>

      {invalidRange ? (
        <ErrorPanel
          error={{ message: copy('Minimum price cannot be more than maximum price.', 'کم از کم قیمت زیادہ سے زیادہ سے زیادہ نہیں ہو سکتی۔') }}
        />
      ) : (
        <ErrorPanel error={unavailable ? null : list.error} onRetry={list.retry} />
      )}
      {list.loading && <CardGridSkeleton />}
      {!list.loading && (!list.error || unavailable) && !list.rows.length && (
        <EmptyPanel
          icon="search"
          title={
            list.isFiltered
              ? copy('No professionals match yet', 'ابھی کوئی ماہر نہیں ملا')
              : copy('No professionals here yet', 'اس سروس میں ابھی کوئی ماہر نہیں')
          }
          description={
            list.isFiltered
              ? copy('Try a wider area or price range.', 'علاقہ یا قیمت کی حد بڑھائیں۔')
              : copy('Professionals will appear here as soon as they join.', 'جیسے ہی ماہرین شامل ہوں گے یہاں دکھائی دیں گے۔')
          }
          action={canPost && copy('Post a job', 'کام پوسٹ کریں')}
          onAction={() => onNavigate(`jobs/new/${categoryId}`)}
        />
      )}
      {!list.loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.rows.map((service, index) => (
            <WorkerCard
              key={service.id}
              service={service}
              index={index}
              onOpen={() => onNavigate(`worker/${service.worker.id}`)}
            />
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
