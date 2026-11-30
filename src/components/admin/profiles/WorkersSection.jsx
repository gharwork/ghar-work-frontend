import { useState } from 'react'
import { listWorkers, setWorkerAward } from '@/adminApi.js'
import { listCategories } from '@/api.js'
import { useAdminAction } from '../shared/useAdminAction.js'
import { ErrorNotice, useRemote } from '@/ApiUi.jsx'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SelectFilter } from '../shared/Filters.jsx'
import { formatDate, fullName } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import StatusBadge from '../shared/StatusBadge.jsx'
import { useAdminList } from '../shared/useAdminList.js'
import WorkerReviewDialog from './WorkerReviewDialog.jsx'
import { useProfileActions } from './useProfileActions.jsx'

const DEFAULTS = { category: '', is_verified: '' }
const QUEUE_FILTER = { is_verified: 'false' }
const NO_FILTER = {}

export default function WorkersSection({ queue = false, onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listWorkers, DEFAULTS, queue ? QUEUE_FILTER : NO_FILTER)
  const categories = useRemote(listCategories)
  const profiles = useProfileActions('workers', list, onChanged)
  const [reviewing, setReviewing] = useState(null)
  const award = useAdminAction()
  const columns = [
    {
      key: 'name',
      header: copy('Worker', 'ورکر'),
      cell: (item) => (
        <PersonCell
          name={fullName(item) || copy('Name not provided', 'نام درج نہیں')}
          meta={`#${item.id} · ${item.city || item.formatted_address || '—'}`}
        />
      ),
    },
    {
      key: 'services',
      header: copy('Services', 'سروسز'),
      cell: (item) =>
        (item.categories || []).map((category) => category.service_name).join(', ') || '—',
    },
    {
      key: 'cnic',
      header: copy('CNIC', 'شناختی کارڈ'),
      cell: (item) => <bdi className="tabular-nums">{item.cnic_number || '—'}</bdi>,
    },
    {
      key: 'joined',
      header: copy('Joined', 'شمولیت'),
      cell: (item) => formatDate(item.created_at, lang),
    },
    {
      key: 'status',
      header: copy('Verification', 'تصدیق'),
      cell: (item) => <StatusBadge status={item.is_verified_worker ? 'VERIFIED' : item.verification_declined ? 'DECLINED' : 'UNVERIFIED'} />,
    },
    {
      key: 'award', header: copy('Best Worker', 'بہترین ورکر'),
      cell: item => (item.is_verified_worker || item.is_best_worker) && <Button size="sm" variant="outline" disabled={award.busy} onClick={async () => {
        if (await award.run(() => setWorkerAward(item.id, !item.is_best_worker), copy('Recommendation updated.', 'سفارش تبدیل ہو گئی۔'))) list.retry()
      }}>{item.is_best_worker ? copy('Remove award', 'اعزاز واپس لیں') : copy('Award Best Worker', 'بہترین ورکر کا اعزاز دیں')}</Button>,
    },
    {
      key: 'actions',
      header: copy('Actions', 'اقدامات'),
      className: 'text-end',
      cell: (item) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant={item.is_verified_worker ? 'outline' : 'default'} onClick={() => setReviewing(item)}>
            {copy('Review', 'جائزہ')}
          </Button>
          {!queue && (
            <>
              <Button size="sm" variant="outline" onClick={() => profiles.edit(item)}>
                {copy('Edit', 'ترمیم')}
              </Button>
              <Button size="sm" variant="destructive-outline" onClick={() => profiles.remove(item)}>
                {copy('Delete', 'حذف')}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <ErrorNotice error={award.error} />
      <PageHeader
        title={queue ? copy('Verification queue', 'تصدیق کی قطار') : copy('Workers', 'ورکرز')}
        description={
          queue
            ? copy('Workers waiting for an identity review. Verified workers earn a badge customers can trust.', 'شناخت کے جائزے کے منتظر ورکرز۔ تصدیق شدہ ورکرز کو قابل اعتماد بیج ملتا ہے۔')
            : copy('Worker profiles, services and verification status.', 'ورکر پروفائل، سروسز اور تصدیق کی حالت۔')
        }
      />
      <FilterBar list={list}>
        <SelectFilter
          list={list}
          name="category"
          label={copy('Service category', 'سروس کا زمرہ')}
          options={(categories.data || []).map((category) => [category.service_key, category.service_name])}
        />
        {!queue && (
          <SelectFilter
            list={list}
            name="is_verified"
            label={copy('Verification', 'تصدیق')}
            options={[
              ['true', copy('Verified', 'تصدیق شدہ')],
              ['false', copy('Pending review', 'جائزہ باقی')],
            ]}
          />
        )}
      </FilterBar>
      <DataTable label={copy('Workers', 'ورکرز')} columns={columns} list={list} />
      {reviewing && (
        <WorkerReviewDialog
          worker={reviewing}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null)
            if (queue) list.refreshAfterRemoval()
            else list.retry()
            onChanged()
          }}
        />
      )}
      {profiles.dialogs}
    </>
  )
}
