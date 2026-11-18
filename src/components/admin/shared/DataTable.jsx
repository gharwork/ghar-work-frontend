import { Inbox } from 'lucide-react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import Pagination from './Pagination.jsx'

const SKELETON_ROWS = 5

function EmptyRows({ filtered, onReset }) {
  const copy = useCopy()
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Inbox className="size-5" aria-hidden="true" />
      </span>
      <h3 className="text-base font-bold">{copy('No records found', 'کوئی ریکارڈ نہیں ملا')}</h3>
      <p className="text-sm text-muted-foreground">
        {filtered
          ? copy('Nothing matches these filters.', 'ان فلٹرز کے مطابق کچھ نہیں ملا۔')
          : copy('Records will appear here once they exist.', 'ریکارڈ بننے کے بعد یہاں نظر آئیں گے۔')}
      </p>
      {filtered && (
        <button type="button" className="cursor-pointer text-sm font-semibold text-primary underline" onClick={onReset}>
          {copy('Clear filters', 'فلٹر ہٹائیں')}
        </button>
      )}
    </div>
  )
}

export default function DataTable({ label, columns, list, rowKey = (row) => row.id }) {
  const copy = useCopy()
  if (list.error)
    return (
      <Card className="p-5">
        <ErrorNotice error={list.error} onRetry={list.retry} />
      </Card>
    )
  const empty = !list.loading && !list.rows.length

  return (
    <Card className="overflow-hidden" aria-busy={list.loading}>
      {empty ? (
        <EmptyRows filtered={list.isFiltered} onReset={list.reset} />
      ) : (
        <Table label={label}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead key={column.key} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.loading
              ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={index}>
                    {columns.map((column) => (
                      <TableCell key={column.key}>
                        <Skeleton className="h-4 w-full max-w-40" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : list.rows.map((row) => (
                  <TableRow key={rowKey(row)}>
                    {columns.map((column) => (
                      <TableCell key={column.key} className={column.className}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      )}
      {list.loading && <span className="sr-only" role="status">{copy('Loading records', 'ریکارڈ لوڈ ہو رہے ہیں')}</span>}
      <Pagination page={list.page} pagination={list.pagination} onPage={list.setPage} />
    </Card>
  )
}
