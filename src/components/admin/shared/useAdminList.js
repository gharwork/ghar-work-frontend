import { useEffect, useState } from 'react'
import { useRemote } from '@/ApiUi.jsx'

const PAGE_SIZE = 10
const DEBOUNCE_MS = 350

const applied = (filters) =>
  Object.fromEntries(
    Object.entries(filters).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
  )

export function useAdminList(loader, defaults, locked = {}) {
  const [draft, setDraft] = useState(defaults)
  const [filters, setFilters] = useState(() => applied(defaults))
  const [page, setPage] = useState(1)
  const lockedKey = JSON.stringify(locked)

  useEffect(() => {
    const next = applied(draft)
    const timer = setTimeout(() => {
      setFilters((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft])

  useEffect(() => setPage(1), [filters, lockedKey])

  const result = useRemote(
    (signal) => loader({ ...filters, ...locked, page, page_size: PAGE_SIZE }, signal),
    [filters, lockedKey, page]
  )
  const rows = result.data?.rows || []
  const pagination = result.data?.pagination || null

  return {
    draft,
    rows,
    pagination,
    page,
    loading: result.loading,
    error: result.error,
    retry: result.retry,
    setPage,
    setFilter: (key, value) => setDraft((current) => ({ ...current, [key]: value })),
    reset: () => setDraft(defaults),
    isFiltered: JSON.stringify(applied(draft)) !== JSON.stringify(applied(defaults)),
    refreshAfterRemoval: () => (rows.length === 1 && page > 1 ? setPage(page - 1) : result.retry()),
  }
}
