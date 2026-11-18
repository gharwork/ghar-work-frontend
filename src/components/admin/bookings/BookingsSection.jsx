import { useState } from 'react'
import { listBookings } from '@/adminApi.js'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SearchFilter, SelectFilter } from '../shared/Filters.jsx'
import { formatDate, formatMoney, fullName } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import StatusBadge, { statusLabel } from '../shared/StatusBadge.jsx'
import { useAdminList } from '../shared/useAdminList.js'
import BookingDetailDialog from './BookingDetailDialog.jsx'

const DEFAULTS = { search: '', status: '' }
const STATUSES = ['PENDING_CONFIRMATION', 'IN_PROGRESS', 'CANCEL_REQUESTED', 'DONE', 'CANCELLED']

export default function BookingsSection({ onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listBookings, DEFAULTS)
  const [selected, setSelected] = useState(null)
  const unnamed = copy('Name not provided', 'نام درج نہیں')
  const columns = [
    {
      key: 'booking',
      header: copy('Booking', 'بکنگ'),
      cell: (item) => (
        <PersonCell name={`#${item.id}`} meta={formatDate(item.created_at, lang)} />
      ),
    },
    {
      key: 'customer',
      header: copy('Customer', 'کسٹمر'),
      cell: (item) => fullName(item.customer_profile) || unnamed,
    },
    {
      key: 'worker',
      header: copy('Worker', 'ورکر'),
      cell: (item) => fullName(item.worker_profile) || unnamed,
    },
    {
      key: 'price',
      header: copy('Price', 'قیمت'),
      cell: (item) => <span className="tabular-nums">{formatMoney(item.price_snapshot)}</span>,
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
      cell: (item) => {
        const pending = item.status === 'CANCEL_REQUESTED'
        return (
          <Button size="sm" variant={pending ? 'default' : 'outline'} onClick={() => setSelected(item)}>
            {pending ? copy('Resolve', 'فیصلہ کریں') : copy('View', 'دیکھیں')}
          </Button>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Bookings', 'بکنگ')}
        description={copy('Every booking between customers and workers. Resolve cancellation requests here.', 'کسٹمرز اور ورکرز کے درمیان تمام بکنگ۔ منسوخی کی درخواستوں کا فیصلہ یہیں کریں۔')}
      />
      <FilterBar list={list}>
        <SearchFilter
          list={list}
          label={copy('Search bookings', 'بکنگ تلاش کریں')}
          placeholder={copy('Booking ID, customer, worker or job', 'بکنگ نمبر، کسٹمر، ورکر یا کام')}
        />
        <SelectFilter
          list={list}
          name="status"
          label={copy('Status', 'حالت')}
          options={STATUSES.map((status) => [status, statusLabel(copy, status)])}
        />
      </FilterBar>
      <DataTable label={copy('Bookings', 'بکنگ')} columns={columns} list={list} />
      {selected && (
        <BookingDetailDialog
          booking={selected}
          onClose={() => setSelected(null)}
          onResolved={() => {
            setSelected(null)
            list.retry()
            onChanged()
          }}
        />
      )}
    </>
  )
}
