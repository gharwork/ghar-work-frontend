import { listCustomers } from '@/adminApi.js'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import DataTable from '../shared/DataTable.jsx'
import { formatDate, fullName } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import { useAdminList } from '../shared/useAdminList.js'
import { useProfileActions } from './useProfileActions.jsx'

const DEFAULTS = {}

export default function CustomersSection({ onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listCustomers, DEFAULTS)
  const profiles = useProfileActions('customers', list, onChanged)
  const columns = [
    {
      key: 'name',
      header: copy('Customer', 'کسٹمر'),
      cell: (item) => (
        <PersonCell
          name={fullName(item) || copy('Name not provided', 'نام درج نہیں')}
          meta={`#${item.id}`}
        />
      ),
    },
    {
      key: 'location',
      header: copy('Location', 'مقام'),
      cell: (item) =>
        item.formatted_address || [item.address_line, item.city].filter(Boolean).join(', ') || '—',
    },
    {
      key: 'jobs',
      header: copy('Jobs', 'کام'),
      cell: (item) => (
        <PersonCell
          name={copy(`${item.jobs_posted} posted`, `${item.jobs_posted} پوسٹ`)}
          meta={copy(
            `${item.jobs_completed} completed · ${item.jobs_cancelled} cancelled`,
            `${item.jobs_completed} مکمل · ${item.jobs_cancelled} منسوخ`
          )}
        />
      ),
    },
    {
      key: 'joined',
      header: copy('Joined', 'شمولیت'),
      cell: (item) => formatDate(item.created_at, lang),
    },
    {
      key: 'actions',
      header: copy('Actions', 'اقدامات'),
      className: 'text-end',
      cell: (item) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => profiles.edit(item)}>
            {copy('Edit', 'ترمیم')}
          </Button>
          <Button size="sm" variant="destructive-outline" onClick={() => profiles.remove(item)}>
            {copy('Delete', 'حذف')}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Customers', 'کسٹمرز')}
        description={copy('Customer profiles and their job history.', 'کسٹمر پروفائل اور ان کے کام کی تاریخ۔')}
      />
      <DataTable label={copy('Customers', 'کسٹمرز')} columns={columns} list={list} />
      {profiles.dialogs}
    </>
  )
}
