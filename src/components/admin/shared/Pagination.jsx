import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'

export default function Pagination({ page, pagination, onPage }) {
  const copy = useCopy()
  if (!pagination || pagination.count === 0) return null
  const totalPages = Math.max(1, pagination.total_pages || 1)
  const first = (page - 1) * pagination.page_size + 1
  const last = Math.min(pagination.count, page * pagination.page_size)

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3"
      aria-label={copy('Pagination', 'صفحات')}
    >
      <p className="text-[13px] text-muted-foreground">
        {copy(
          `Showing ${first}–${last} of ${pagination.count}`,
          `${pagination.count} میں سے ${first}–${last}`
        )}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft aria-hidden="true" />
          {copy('Previous', 'پچھلا')}
        </Button>
        <span className="text-[13px] font-semibold">
          {copy(`Page ${page} of ${totalPages}`, `صفحہ ${page} از ${totalPages}`)}
        </span>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          {copy('Next', 'اگلا')}
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
