import { useCopy } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'

const STATUS = {
  ACTIVE: ['success', 'Active', 'فعال'],
  INACTIVE: ['destructive', 'Inactive', 'غیر فعال'],
  VERIFIED: ['success', 'Verified', 'تصدیق شدہ'],
  UNVERIFIED: ['warning', 'Pending review', 'جائزہ باقی'],
  PENDING_REVIEW: ['warning', 'Pending review', 'زیر جائزہ'],
  DECLINED: ['destructive', 'Declined', 'مسترد'],
  OPEN: ['default', 'Open', 'کھلا'],
  ASSIGNED: ['warning', 'Assigned', 'تفویض شدہ'],
  CLOSED: ['success', 'Closed', 'مکمل'],
  CANCELLED: ['destructive', 'Cancelled', 'منسوخ'],
  PENDING_CONFIRMATION: ['neutral', 'Awaiting worker', 'ورکر کا انتظار'],
  IN_PROGRESS: ['default', 'In progress', 'جاری'],
  CANCEL_REQUESTED: ['warning', 'Cancel requested', 'منسوخی کی درخواست'],
  DONE: ['success', 'Completed', 'مکمل'],
}

export function statusLabel(copy, status) {
  const entry = STATUS[status]
  return entry ? copy(entry[1], entry[2]) : status || '—'
}

export default function StatusBadge({ status }) {
  const copy = useCopy()
  return <Badge variant={STATUS[status]?.[0] || 'neutral'}>{statusLabel(copy, status)}</Badge>
}
