import { listChatReports, resolveChatReport } from '@/adminApi.js'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import DataTable from '../shared/DataTable.jsx'
import { FilterBar, SearchFilter, SelectFilter } from '../shared/Filters.jsx'
import { formatDate } from '../shared/format.js'
import PageHeader, { PersonCell } from '../shared/PageHeader.jsx'
import { useAdminAction } from '../shared/useAdminAction.js'
import { useAdminList } from '../shared/useAdminList.js'

const DEFAULTS = { search: '', resolved: 'false', reason: '' }

export default function ReportsSection({ onChanged }) {
  const copy = useCopy()
  const { lang } = useLang()
  const list = useAdminList(listChatReports, DEFAULTS)
  const action = useAdminAction()
  const reasons = [
    ['SPAM', copy('Spam', 'اسپام')],
    ['ABUSE', copy('Abusive behaviour', 'نازیبا رویہ')],
    ['FRAUD', copy('Fraud or scam', 'دھوکہ دہی')],
    ['OTHER', copy('Other', 'دیگر')],
  ]
  const toggle = async (report) => {
    const done = await action.run(
      () => resolveChatReport(report.id, !report.resolved),
      report.resolved ? copy('Report reopened.', 'رپورٹ دوبارہ کھول دی گئی۔') : copy('Report resolved.', 'رپورٹ حل ہو گئی۔')
    )
    if (!done) return
    list.retry()
    onChanged()
  }
  const role = (person) => (person.role === 'WORKER' ? copy('Worker', 'ورکر') : copy('Customer', 'کسٹمر'))
  const columns = [
    {
      key: 'reported',
      header: copy('Reported person', 'جس کی رپورٹ ہوئی'),
      cell: (item) => (
        <PersonCell
          name={item.reported.name}
          meta={`${role(item.reported)} · #${item.reported.id}${item.reported.is_active ? '' : ` · ${copy('Deactivated', 'غیر فعال')}`}`}
        />
      ),
    },
    {
      key: 'reporter',
      header: copy('Reported by', 'رپورٹ کرنے والا'),
      cell: (item) => <PersonCell name={item.reporter.name} meta={role(item.reporter)} />,
    },
    {
      key: 'reason',
      header: copy('Reason', 'وجہ'),
      cell: (item) => (
        <div className="grid max-w-xs gap-1">
          <Badge variant="warning" className="justify-self-start">{item.reason_label}</Badge>
          {item.details && <p className="text-[13px] text-muted-foreground">{item.details}</p>}
        </div>
      ),
    },
    { key: 'date', header: copy('Reported', 'تاریخ'), cell: (item) => formatDate(item.created_at, lang, true) },
    {
      key: 'status',
      header: copy('Status', 'حالت'),
      cell: (item) => (
        <Badge variant={item.resolved ? 'success' : 'destructive'}>
          {item.resolved ? copy('Resolved', 'حل شدہ') : copy('Open', 'کھلی')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: copy('Actions', 'اقدامات'),
      className: 'text-end',
      cell: (item) => (
        <Button size="sm" variant="outline" disabled={action.busy} onClick={() => toggle(item)}>
          {item.resolved ? copy('Reopen', 'دوبارہ کھولیں') : copy('Mark resolved', 'حل شدہ کریں')}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={copy('Chat reports', 'چیٹ رپورٹس')}
        description={copy(
          'Reports filed from conversations. Messages stay encrypted, so act on the reason and details. Deactivate an account from Users if needed.',
          'گفتگو سے بھیجی گئی رپورٹس۔ پیغامات محفوظ رہتے ہیں، اس لیے وجہ اور تفصیل کی بنیاد پر فیصلہ کریں۔ ضرورت ہو تو صارفین سے اکاؤنٹ غیر فعال کریں۔'
        )}
      />
      <FilterBar list={list}>
        <SearchFilter
          list={list}
          label={copy('Search reports', 'رپورٹس تلاش کریں')}
          placeholder={copy('Name of either person', 'کسی بھی فرد کا نام')}
        />
        <SelectFilter
          list={list}
          name="resolved"
          label={copy('Status', 'حالت')}
          options={[
            ['false', copy('Open', 'کھلی')],
            ['true', copy('Resolved', 'حل شدہ')],
          ]}
        />
        <SelectFilter list={list} name="reason" label={copy('Reason', 'وجہ')} options={reasons} />
      </FilterBar>
      <DataTable label={copy('Chat reports', 'چیٹ رپورٹس')} columns={columns} list={list} />
    </>
  )
}
