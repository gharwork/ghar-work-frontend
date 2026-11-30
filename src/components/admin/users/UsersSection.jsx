import { useState } from 'react'
import { listUsers, setJobPosting, setUserStatus } from '@/adminApi.js'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SearchFilter, SelectFilter } from '../shared/Filters.jsx'
import { formatDate, fullName } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import StatusBadge from '../shared/StatusBadge.jsx'
import { useAdminAction } from '../shared/useAdminAction.js'
import { useAdminList } from '../shared/useAdminList.js'

const DEFAULTS = { search: '', role: '', is_active: '' }

export default function UsersSection({ user, onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listUsers, DEFAULTS)
  const action = useAdminAction()
  const posting = useAdminAction()
  const [target, setTarget] = useState(null)
  const nameOf = (item) => fullName(item) || copy('Name not provided', 'نام درج نہیں')
  const close = () => {
    action.clearError()
    setTarget(null)
  }
  const confirm = async (reason) => {
    const activating = !target.is_active
    const done = await action.run(
      () => setUserStatus(target.id, activating, reason),
      activating ? copy('Account activated.', 'اکاؤنٹ فعال ہو گیا۔') : copy('Account deactivated.', 'اکاؤنٹ غیر فعال ہو گیا۔')
    )
    if (!done) return
    setTarget(null)
    list.retry()
    onChanged()
  }
  const columns = [
    {
      key: 'name',
      header: copy('User', 'صارف'),
      cell: (item) => <PersonCell name={nameOf(item)} meta={`#${item.id}`} />,
    },
    {
      key: 'contact',
      header: copy('Contact', 'رابطہ'),
      cell: (item) => (
        <PersonCell name={item.email || '—'} meta={<bdi>{item.phone || '—'}</bdi>} />
      ),
    },
    {
      key: 'role',
      header: copy('Role', 'کردار'),
      cell: (item) => (
        <Badge variant={item.role_key === 'ADMIN' ? 'default' : 'neutral'}>
          {item.role_display_name || item.role_key || copy('No role', 'کردار نہیں')}
        </Badge>
      ),
    },
    {
      key: 'joined',
      header: copy('Joined', 'شمولیت'),
      cell: (item) => formatDate(item.created_at, lang),
    },
    {
      key: 'status',
      header: copy('Status', 'حالت'),
      cell: (item) => <StatusBadge status={item.is_active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'posting',
      header: copy('Job posting', 'کام پوسٹ کرنے کی اجازت'),
      cell: (item) => item.role_key === 'CUSTOMER' ? (
        <Button size="sm" variant="outline" disabled={posting.busy} onClick={async () => {
          const saved = await posting.run(() => setJobPosting(item.id, !item.can_post_jobs),
            copy('Job posting permission updated.', 'کام پوسٹ کرنے کی اجازت تبدیل ہو گئی۔'))
          if (saved) { list.retry(); onChanged() }
        }}>
          {item.can_post_jobs ? copy('Revoke posting', 'اجازت واپس لیں') : copy('Allow posting', 'پوسٹ کی اجازت دیں')}
        </Button>
      ) : '—',
    },
    {
      key: 'actions',
      header: copy('Actions', 'اقدامات'),
      className: 'text-end',
      cell: (item) => {
        const self = item.id === user.id
        return (
          <Button
            size="sm"
            variant={item.is_active ? 'destructive-outline' : 'outline'}
            disabled={self}
            title={self ? copy('You cannot deactivate your own account.', 'آپ اپنا اکاؤنٹ غیر فعال نہیں کر سکتے۔') : undefined}
            onClick={() => setTarget(item)}
          >
            {item.is_active ? copy('Deactivate', 'غیر فعال کریں') : copy('Activate', 'فعال کریں')}
          </Button>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Users', 'صارفین')}
        description={copy('Every account on GharWork. Deactivating signs the user out immediately.', 'گھر ورک کے تمام اکاؤنٹس۔ غیر فعال کرنے پر صارف فوراً سائن آؤٹ ہو جاتا ہے۔')}
      />
      <FilterBar list={list}>
        <SearchFilter
          list={list}
          label={copy('Search users', 'صارف تلاش کریں')}
          placeholder={copy('Name, email or phone', 'نام، ای میل یا فون')}
        />
        <SelectFilter
          list={list}
          name="role"
          label={copy('Role', 'کردار')}
          options={[
            ['CUSTOMER', copy('Customer', 'کسٹمر')],
            ['WORKER', copy('Worker', 'ورکر')],
            ['ADMIN', copy('Admin', 'ایڈمن')],
          ]}
        />
        <SelectFilter
          list={list}
          name="is_active"
          label={copy('Account status', 'اکاؤنٹ کی حالت')}
          options={[
            ['true', copy('Active', 'فعال')],
            ['false', copy('Inactive', 'غیر فعال')],
          ]}
        />
      </FilterBar>
      <DataTable label={copy('Users', 'صارفین')} columns={columns} list={list} />
      <ErrorNotice error={posting.error} />
      {target && (
        <ConfirmDialog
          title={target.is_active ? copy('Deactivate this account?', 'یہ اکاؤنٹ غیر فعال کریں؟') : copy('Activate this account?', 'یہ اکاؤنٹ فعال کریں؟')}
          description={
            target.is_active
              ? copy('The user is signed out everywhere and cannot sign in until reactivated.', 'صارف ہر جگہ سے سائن آؤٹ ہو جائے گا اور دوبارہ فعال ہونے تک سائن ان نہیں کر سکے گا۔')
              : copy('The user will be able to sign in again.', 'صارف دوبارہ سائن ان کر سکے گا۔')
          }
          subject={`${nameOf(target)} · #${target.id}`}
          confirmLabel={target.is_active ? copy('Deactivate account', 'اکاؤنٹ غیر فعال کریں') : copy('Activate account', 'اکاؤنٹ فعال کریں')}
          destructive={target.is_active}
          note={{ label: copy('Reason', 'وجہ'), required: target.is_active }}
          action={action}
          onConfirm={confirm}
          onClose={close}
        />
      )}
    </>
  )
}
