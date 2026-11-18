import { useState } from 'react'
import { cancelJob, listJobs } from '@/adminApi.js'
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
const STATUSES = ['OPEN', 'ASSIGNED', 'CLOSED', 'CANCELLED']

export default function JobsSection({ onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listJobs, DEFAULTS)
  const categories = useRemote(listCategories)
  const action = useAdminAction()
  const [target, setTarget] = useState(null)
  const close = () => {
    action.clearError()
    setTarget(null)
  }
  const confirm = async (reason) => {
    const done = await action.run(
      () => cancelJob(target.id, reason),
      copy('Job listing removed.', 'کام ہٹا دیا گیا۔')
    )
    if (!done) return
    setTarget(null)
    list.retry()
    onChanged()
  }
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
      cell: (item) => (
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
        description={copy('Every job posted by customers. Remove open listings that break the rules.', 'کسٹمرز کے پوسٹ کیے گئے تمام کام۔ قواعد کے خلاف کھلے کام ہٹائیں۔')}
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
      {target && (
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
