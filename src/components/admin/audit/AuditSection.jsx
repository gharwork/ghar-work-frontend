import { listAuditLogs } from '@/adminApi.js'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SearchFilter, SelectFilter } from '../shared/Filters.jsx'
import { formatDate } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import { useAdminList } from '../shared/useAdminList.js'
import { actionTitle, AUDIT_ACTIONS, AUDIT_TARGETS, targetLabel } from './auditLabels.js'

const DEFAULTS = { search: '', action: '', target_type: '' }
const DESTRUCTIVE = ['USER_DEACTIVATED', 'PROFILE_DELETED', 'JOB_CANCELLED', 'WORKER_UNVERIFIED']

export default function AuditSection() {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listAuditLogs, DEFAULTS)
  const columns = [
    {
      key: 'time',
      header: copy('When', 'وقت'),
      cell: (item) => (
        <time dateTime={item.created_at} className="whitespace-nowrap">
          {formatDate(item.created_at, lang, true)}
        </time>
      ),
    },
    {
      key: 'actor',
      header: copy('Admin', 'ایڈمن'),
      cell: (item) => (
        <PersonCell name={item.actor_label} meta={item.actor_id ? `#${item.actor_id}` : copy('Account removed', 'اکاؤنٹ موجود نہیں')} />
      ),
    },
    {
      key: 'action',
      header: copy('Action', 'کارروائی'),
      cell: (item) => (
        <Badge variant={DESTRUCTIVE.includes(item.action) ? 'destructive' : 'default'}>
          {actionTitle(copy, item.action)}
        </Badge>
      ),
    },
    {
      key: 'target',
      header: copy('Record', 'ریکارڈ'),
      cell: (item) => (
        <PersonCell
          name={item.target_label || `#${item.target_id}`}
          meta={`${targetLabel(copy, item.target_type)}${item.target_id ? ` · #${item.target_id}` : ''}`}
        />
      ),
    },
    {
      key: 'note',
      header: copy('Note', 'نوٹ'),
      cell: (item) => <span className="text-muted-foreground">{item.note || '—'}</span>,
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Audit log', 'آڈٹ لاگ')}
        description={copy('A permanent record of every change made by administrators.', 'منتظمین کی ہر تبدیلی کا مستقل ریکارڈ۔')}
      />
      <FilterBar list={list}>
        <SearchFilter
          list={list}
          label={copy('Search the log', 'لاگ میں تلاش کریں')}
          placeholder={copy('Admin, record or note', 'ایڈمن، ریکارڈ یا نوٹ')}
        />
        <SelectFilter
          list={list}
          name="action"
          label={copy('Action', 'کارروائی')}
          options={Object.keys(AUDIT_ACTIONS).map((action) => [action, actionTitle(copy, action)])}
        />
        <SelectFilter
          list={list}
          name="target_type"
          label={copy('Record type', 'ریکارڈ کی قسم')}
          options={Object.keys(AUDIT_TARGETS).map((target) => [target, targetLabel(copy, target)])}
        />
      </FilterBar>
      <DataTable label={copy('Audit log', 'آڈٹ لاگ')} columns={columns} list={list} />
    </>
  )
}
