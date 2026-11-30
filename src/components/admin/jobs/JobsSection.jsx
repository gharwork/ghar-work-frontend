import { useState } from 'react'
import { cancelJob, listJobs, listServiceReviews, reviewJob, reviewService } from '@/adminApi.js'
import { listCategories } from '@/api.js'
import { useRemote } from '@/ApiUi.jsx'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SearchFilter, SelectFilter } from '../shared/Filters.jsx'
import { formatDate, formatMoney, fullName } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import StatusBadge, { statusLabel } from '../shared/StatusBadge.jsx'
import { useAdminAction } from '../shared/useAdminAction.js'
import { useAdminList } from '../shared/useAdminList.js'

const DEFAULTS = { search: '', status: '', category: '' }
const STATUSES = ['PENDING_REVIEW', 'OPEN', 'DECLINED', 'ASSIGNED', 'CLOSED', 'CANCELLED']

export default function JobsSection({ onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listJobs, DEFAULTS)
  const categories = useRemote(listCategories)
  const services = useAdminList(listServiceReviews, {})
  const action = useAdminAction()
  const [target, setTarget] = useState(null)
  const close = () => {
    action.clearError()
    setTarget(null)
  }
  const confirm = async (reason) => {
    const done = await action.run(
      () => target.decision
        ? (target.service ? reviewService : reviewJob)(target.id, { decision: target.decision, updated_at: target.updated_at, note: reason })
        : cancelJob(target.id, reason)
    )
    if (!done) return
    setTarget(null)
    services.retry()
    list.retry()
    onChanged()
  }
  const reviewButtons = (item, service = false) => <div className="flex flex-wrap justify-end gap-2">
    {['APPROVE', 'DECLINE'].map(decision => <Button key={decision} size="sm" variant={decision === 'APPROVE' ? 'default' : 'outline'}
      onClick={() => { action.clearError(); setTarget({ ...item, title: item.title || item.category?.service_name, service, decision }) }}>
      {decision === 'APPROVE' ? copy('Approve', 'منظور کریں') : copy('Decline', 'مسترد کریں')}
    </Button>)}
  </div>
  const columns = [
    {
      key: 'job',
      header: copy('Job', 'کام'),
      cell: (item) => (
        <PersonCell name={item.title} meta={`#${item.id} · ${item.service_category?.service_name || '—'}`} />
      ),
    },
    {
      key: 'customer',
      header: copy('Customer', 'کسٹمر'),
      cell: (item) => fullName(item.customer_profile) || copy('Name not provided', 'نام درج نہیں'),
    },
    {
      key: 'budget',
      header: copy('Budget', 'بجٹ'),
      cell: (item) => <span className="tabular-nums">{formatMoney(item.budget)}</span>,
    },
    {
      key: 'posted',
      header: copy('Posted', 'پوسٹ'),
      cell: (item) => formatDate(item.created_at, lang),
    },
    {
      key: 'status',
      header: copy('Status', 'حالت'),
      cell: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: 'actions',
      header: copy('Actions', 'اقدامات'),
      className: 'text-end',
      cell: (item) => item.status === 'PENDING_REVIEW' ? reviewButtons(item) : (
        <Button
          size="sm"
          variant="destructive-outline"
          disabled={item.status !== 'OPEN'}
          title={item.status === 'OPEN' ? undefined : copy('Only open listings can be removed.', 'صرف کھلے کام ہٹائے جا سکتے ہیں۔')}
          onClick={() => setTarget(item)}
        >
          {copy('Remove', 'ہٹائیں')}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Job listings', 'کام کی فہرست')}
        description={copy('Review customer jobs and worker services before publication.', 'اشاعت سے پہلے کاموں اور سروسز کا جائزہ لیں۔')}
      />
      <FilterBar list={list}>
        <SearchFilter
          list={list}
          label={copy('Search jobs', 'کام تلاش کریں')}
          placeholder={copy('Job ID, title or customer', 'کام نمبر، عنوان یا کسٹمر')}
        />
        <SelectFilter
          list={list}
          name="status"
          label={copy('Status', 'حالت')}
          options={STATUSES.map((status) => [status, statusLabel(copy, status)])}
        />
        <SelectFilter
          list={list}
          name="category"
          label={copy('Service category', 'سروس کا زمرہ')}
          options={(categories.data || []).map((category) => [category.service_key, category.service_name])}
        />
      </FilterBar>
      <DataTable label={copy('Job listings', 'کام کی فہرست')} columns={columns} list={list} />
      <h2 className="mt-8 text-xl font-semibold">{copy('Worker services awaiting review', 'ورکر سروسز کا جائزہ')}</h2>
      <DataTable label={copy('Pending services', 'زیر جائزہ سروسز')} list={services} columns={[
        { key: 'category', header: copy('Service', 'سروس'), cell: item => <PersonCell name={item.category.service_name} meta={item.worker} /> },
        { key: 'description', header: copy('Description', 'تفصیل'), cell: item => item.description || '—' },
        { key: 'price', header: copy('Price', 'قیمت'), cell: item => formatMoney(item.price) },
        { key: 'actions', header: copy('Review', 'جائزہ'), cell: item => reviewButtons(item, true) },
      ]} />
      {target?.decision && <ConfirmDialog title={target.decision === 'APPROVE' ? copy('Approve publication?', 'اشاعت منظور کریں؟') : copy('Decline this listing?', 'یہ پوسٹ مسترد کریں؟')}
        description={target.description || target.title} subject={target.title} confirmLabel={target.decision === 'APPROVE' ? copy('Approve', 'منظور کریں') : copy('Decline', 'مسترد کریں')}
        destructive={target.decision === 'DECLINE'} note={{ label: copy('Review note', 'جائزے کا نوٹ') }} action={action} onConfirm={confirm} onClose={close} />}
      {target && !target.decision && (
        <ConfirmDialog
          destructive
          title={copy('Remove this job listing?', 'یہ کام ہٹائیں؟')}
          description={copy('The listing is cancelled and pending proposals are rejected. This cannot be undone.', 'کام منسوخ اور زیر التوا تجاویز مسترد ہو جائیں گی۔ یہ واپس نہیں ہو سکتا۔')}
          subject={`${target.title} · #${target.id}`}
          confirmLabel={copy('Remove listing', 'کام ہٹائیں')}
          note={{ label: copy('Reason', 'وجہ'), required: true }}
          action={action}
          onConfirm={confirm}
          onClose={close}
        />
      )}
    </>
  )
}
