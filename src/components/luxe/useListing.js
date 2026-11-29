import { useEffect, useState } from 'react'
import { useRemote } from '@/ApiUi.jsx'

const DEBOUNCE_MS = 350

const clean = (filters) =>
  Object.fromEntries(
    Object.entries(filters).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
  )

const same = (left, right) => JSON.stringify(left) === JSON.stringify(right)

export function useListing(loader, defaults, locked = {}, pageSize = 12) {
  const [draft, setDraft] = useState(defaults)
  const [filters, setFilters] = useState(() => clean(defaults))
  const [page, setPage] = useState(1)
  const lockedKey = JSON.stringify(locked)

  useEffect(() => {
    const next = clean(draft)
    const timer = setTimeout(
      () => setFilters((current) => (same(current, next) ? current : next)),
      DEBOUNCE_MS
    )
    return () => clearTimeout(timer)
  }, [draft])

  useEffect(() => setPage(1), [filters, lockedKey])

  const result = useRemote(
    (signal) => loader({ ...filters, ...locked, page, page_size: pageSize }, signal),
    [filters, lockedKey, page]
  )

  return {
    draft,
    page,
    setPage,
    rows: result.data?.rows || [],
    pagination: result.data?.pagination || null,
    loading: result.loading,
    error: result.error,
    retry: result.retry,
    setFilter: (key, value) => setDraft((current) => ({ ...current, [key]: value })),
    reset: () => setDraft(defaults),
    isFiltered: !same(clean(draft), clean(defaults)),
  }
}
