import { useMemo, useState } from 'react'
import { useLang } from './i18n.jsx'

/* ---- icons ------------------------------------------------------------- */
function SearchIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.2-3.2" />
    </svg>
  )
}
function CalendarIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  )
}
function ChatIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H8l-4 4V5z" />
    </svg>
  )
}
function TagIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4h7l9 9-7 7-9-9V4z" /><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
}
function BellIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 20a2 2 0 0 0 4 0" />
    </svg>
  )
}
function StarIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" />
    </svg>
  )
}
function CardIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3 10h18M7 15h4" />
    </svg>
  )
}
function CheckBadgeIc() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M8 12l2.5 2.5L16 9" />
    </svg>
  )
}
function ClockIc() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 1.5M9 3L5.5 5.5M15 3l3.5 2.5" />
    </svg>
  )
}
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}
function DoubleCheckIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 13l4 4 8-9M12 17l1 1 8-9" />
    </svg>
  )
}

const ITEM_ICONS = { calendar: CalendarIc, chat: ChatIc, tag: TagIc, bell: BellIc, star: StarIc, card: CardIc }
const GROUP_ORDER = ['today', 'yesterday', 'week']

function hideImg(e) {
  e.currentTarget.style.display = 'none'
}

export default function NotificationsScreen() {
  const { t } = useLang()
  const n = t.notifs
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [readIds, setReadIds] = useState(() => new Set())

  const items = n.items || []

  // counts per filter (totals, not just unread) — computed from the data
  const counts = useMemo(() => {
    const c = { all: items.length, bookings: 0, messages: 0, offers: 0, system: 0 }
    items.forEach((it) => { c[it.cat] = (c[it.cat] || 0) + 1 })
    return c
  }, [items])

  const q = query.trim().toLowerCase()
  const visible = items.filter((it) => {
    if (filter !== 'all' && it.cat !== filter) return false
    if (q && !(`${it.title} ${it.body}`.toLowerCase().includes(q))) return false
    return true
  })

  const isUnread = (it) => it.unread && !readIds.has(it.id)
  const markAll = () => setReadIds(new Set(items.map((it) => it.id)))
  const markItem = (id) => setReadIds((prev) => new Set(prev).add(id))

  const grouped = GROUP_ORDER
    .map((g) => ({ key: g, label: n.groups[g], list: visible.filter((it) => it.group === g) }))
    .filter((g) => g.list.length > 0)

  return (
    <div className="notif">
      <header className="notif-head">
        <div className="notif-head-text">
          <h1>{n.title}</h1>
          <p>{n.sub}</p>
        </div>
        <label className="notif-search">
          <SearchIc />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={n.search}
            aria-label={n.search}
          />
        </label>
      </header>

      <div className="notif-bar">
        <div className="notif-filters">
          {n.filters.map((f) => (
            <button
              key={f.key}
              className={`notif-filter${filter === f.key ? ' active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.name}
              <span className="notif-filter-count">{counts[f.key] || 0}</span>
            </button>
          ))}
        </div>
        <button className="notif-markall" onClick={markAll}>
          <DoubleCheckIc /> {n.markAll}
        </button>
      </div>

      {grouped.length === 0 ? (
        <div className="notif-empty">
          <span className="notif-empty-ic"><BellIc /></span>
          <h3>{n.empty}</h3>
          <p>{n.emptySub}</p>
        </div>
      ) : (
        grouped.map((g, gi) => (
          <section className="notif-group" key={g.key}>
            <div className="notif-group-head">
              <h2>{g.label}</h2>
              {gi === 0 ? <button className="notif-group-mark" onClick={markAll}>{n.markRead}</button> : null}
            </div>
            <ul className="notif-list">
              {g.list.map((it) => {
                const Icon = ITEM_ICONS[it.icon] || BellIc
                return (
                  <li key={it.id}>
                    <button
                      className={`notif-item${isUnread(it) ? ' unread' : ''}`}
                      onClick={() => markItem(it.id)}
                    >
                      <span className="notif-item-dot" />
                      <span className={`notif-item-ic tone-${it.tone}`}><Icon /></span>
                      <span className="notif-item-text">
                        <span className="notif-item-title">{it.title}</span>
                        <span className="notif-item-body">{it.body}</span>
                        <span className="notif-item-time">{it.time}</span>
                      </span>
                      <span className="notif-item-right">
                        {it.right === 'avatar' ? (
                          <span className="notif-item-av"><img src={it.img} alt="" onError={hideImg} /></span>
                        ) : it.right === 'check' ? (
                          <span className="notif-item-badge ok"><CheckBadgeIc /></span>
                        ) : it.right === 'clock' ? (
                          <span className="notif-item-badge alarm"><ClockIc /></span>
                        ) : null}
                      </span>
                      <span className="notif-item-chev"><Chevron /></span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
