import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { serviceIcons } from './dashImages.js'

/* ---- icons ------------------------------------------------------------- */
function SearchIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
    </svg>
  )
}
function FilterIc() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 5h18M6 12h12M10 19h4" />
    </svg>
  )
}
function GridIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="1.6" /><rect x="13" y="4" width="7" height="7" rx="1.6" /><rect x="4" y="13" width="7" height="7" rx="1.6" /><rect x="13" y="13" width="7" height="7" rx="1.6" />
    </svg>
  )
}
function CalendarIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  )
}
function ClockIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" />
    </svg>
  )
}
function CheckIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  )
}
function XIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  )
}
function StarIc() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" />
    </svg>
  )
}
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}
function BackIc() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  )
}
function PinIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" />
    </svg>
  )
}
function CoinIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v10M9.5 9.2a2.4 2.4 0 0 1 2.5-1.6c1.4 0 2.3.8 2.3 1.8 0 2.4-4.8 1.4-4.8 3.8 0 1 1 1.8 2.4 1.8a2.4 2.4 0 0 0 2.5-1.6" />
    </svg>
  )
}
function WalletIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1H5a2 2 0 0 0 0 4h14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><circle cx="16" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}
function HashIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 4L7 20M17 4l-2 16M5 9h15M4 15h15" />
    </svg>
  )
}
function ProfileIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.4 3-5.5 7-5.5s7 2.1 7 5.5" />
    </svg>
  )
}
function ChatDotsIc() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H8l-4 4V5z" /><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />
    </svg>
  )
}
function RefreshIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M18 4v5h-5M6 20v-5h5" />
    </svg>
  )
}
function PlusIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
/* ---- sample data ------------------------------------------------------ */
const av = (n) => `https://i.pravatar.cc/120?img=${n}`
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`

const BOOKINGS = [
  {
    id: 'b1', key: 'electrician', service: 'Electrical Work', tagline: 'Wiring & Installation',
    provider: 'Imran Ali', img: av(12), online: true, rating: 4.9, jobs: '320+', status: 'pending',
    date: 'Tomorrow, 3 Oct 2025', time: '3:00 PM - 5:00 PM', price: 'Rs. 1,000 - 1,200',
    location: 'Layyah Bypass Road, Layyah', payment: 'Cash on Service', ref: '#GW728391',
    description: 'Need an electrician to fix some wiring issues and install a new light in the living room.',
    photos: [5691588, 5463580, 34054464],
  },
  {
    id: 'b2', key: 'ac', service: 'AC Repair', tagline: 'Service & Gas Refill',
    provider: 'Bilal Ahmed', img: av(13), online: true, rating: 4.8, jobs: '210+', status: 'confirmed',
    date: '5 Oct 2025', time: '11:00 AM - 1:00 PM', price: 'Rs. 1,500',
    location: 'Model Town, Lahore', payment: 'JazzCash', ref: '#GW728402',
    description: 'Split AC not cooling properly. Needs servicing and a gas top-up before summer.',
    photos: [38788452, 5463580, 34054464],
  },
  {
    id: 'b3', key: 'plumber', service: 'Plumber', tagline: 'Leak Repair',
    provider: 'Usman Tariq', img: av(33), online: false, rating: 4.7, jobs: '158+', status: 'inprogress',
    date: '28 Sep 2025', time: '10:00 AM - 12:00 PM', price: 'Rs. 900',
    location: 'Johar Town, Lahore', payment: 'Cash on Service', ref: '#GW728388',
    description: 'Kitchen sink pipe is leaking. Requires replacement of the fitting under the basin.',
    photos: [32588548, 5691588, 5463580],
  },
  {
    id: 'b4', key: 'cleaning', service: 'Home Cleaning', tagline: 'Deep Clean',
    provider: 'Ayesha Khan', img: av(45), online: false, rating: 5.0, jobs: '415+', status: 'completed',
    date: '25 Sep 2025', time: '2:00 PM - 4:00 PM', price: 'Rs. 800',
    location: 'Gulberg III, Lahore', payment: 'Cash on Service', ref: '#GW728350',
    description: 'Full deep cleaning of a 2-bedroom apartment including kitchen and bathrooms.',
    photos: [6196685, 6195949, 5463580],
  },
  {
    id: 'b5', key: 'carpenter', service: 'Carpenter', tagline: 'Furniture Repair',
    provider: 'Hamza Raza', img: av(60), online: false, rating: 4.6, jobs: '98+', status: 'cancelled',
    date: '20 Sep 2025', time: '4:00 PM - 6:00 PM', price: 'Rs. 1,200',
    location: 'DHA Phase 5, Lahore', payment: 'Cash on Service', ref: '#GW728321',
    description: 'Wardrobe door hinge broken and a drawer needs realignment.',
    photos: [5691588, 34054464, 5463580],
  },
  {
    id: 'b6', key: 'pest', service: 'Pest Control', tagline: 'Full Home Spray',
    provider: 'Ali Hassan', img: av(68), online: false, rating: 4.8, jobs: '175+', status: 'completed',
    date: '12 Sep 2025', time: '11:00 AM - 1:00 PM', price: 'Rs. 700',
    location: 'Bahria Town, Lahore', payment: 'JazzCash', ref: '#GW728299',
    description: 'General pest control treatment for cockroaches and mosquitoes across the house.',
    photos: [6195949, 6196685, 5463580],
  },
]

const TAB_ICON = { all: GridIc, upcoming: CalendarIc, inprogress: ClockIc, completed: CheckIc, cancelled: XIc }
const TAB_MATCH = {
  all: () => true,
  upcoming: (b) => b.status === 'pending' || b.status === 'confirmed',
  inprogress: (b) => b.status === 'inprogress',
  completed: (b) => b.status === 'completed',
  cancelled: (b) => b.status === 'cancelled',
}
const TAB_KEYS = ['all', 'upcoming', 'inprogress', 'completed', 'cancelled']

function hideImg(e) { e.currentTarget.style.display = 'none' }

/* ---- booking card ----------------------------------------------------- */
function BookingCard({ b, active, statusLabel, jobsLabel, onClick }) {
  return (
    <button className={`book-card${active ? ' active' : ''}`} onClick={onClick}>
      <span className={`book-thumb tint-${b.key}`}>
        <img src={serviceIcons[b.key]} alt="" loading="lazy" onError={hideImg} />
      </span>
      <span className="book-card-main">
        <span className="book-card-title">{b.service}</span>
        <span className="book-card-provider">{b.provider}</span>
        <span className="book-card-rating"><StarIc /> {b.rating.toFixed(1)} <em>({b.jobs} {jobsLabel})</em></span>
      </span>
      <span className="book-card-when">
        <span><CalendarIc /> {b.date}</span>
        <span><ClockIc /> {b.time}</span>
      </span>
      <span className="book-card-end">
        <span className={`book-status s-${b.status}`}>{statusLabel}</span>
        <span className="book-card-price">{b.price}</span>
      </span>
      <span className="book-card-chev"><Chevron /></span>
    </button>
  )
}

/* ---- detail panel ----------------------------------------------------- */
function DetailPanel({ b, t, onBack }) {
  const active = b.status !== 'completed' && b.status !== 'cancelled'
  return (
    <div className="book-detail-inner">
      <div className="book-detail-head">
        <button className="book-back" onClick={onBack} aria-label="Back"><BackIc /></button>
        <h3>{t.details}</h3>
        <span className={`book-status s-${b.status}`}>{t.status[b.status]}</span>
      </div>

      <div className="book-detail-hero">
        <span className={`book-thumb book-thumb-lg tint-${b.key}`}>
          <img src={serviceIcons[b.key]} alt="" onError={hideImg} />
        </span>
        <div className="book-detail-hero-text">
          <span className="book-detail-service">{b.service}</span>
          <span className="book-detail-tagline">{b.tagline}</span>
        </div>
      </div>

      <div className="book-detail-provider">
        <span className="book-detail-av">
          <img src={b.img} alt="" onError={hideImg} />
          {b.online ? <span className="book-online" /> : null}
        </span>
        <div className="book-detail-prov-text">
          <span className="book-detail-prov-name">{b.provider}</span>
          <span className="book-detail-prov-rating"><StarIc /> {b.rating.toFixed(1)} ({b.jobs} {t.jobs})</span>
        </div>
        <button className="book-viewprofile"><ProfileIc /> {t.viewProfile}</button>
      </div>

      <ul className="book-detail-info">
        <li><span className="book-info-ic"><CalendarIc /></span><span className="book-info-lbl">{t.date}</span><span className="book-info-val">{b.date}</span></li>
        <li><span className="book-info-ic"><ClockIc /></span><span className="book-info-lbl">{t.time}</span><span className="book-info-val">{b.time}</span></li>
        <li><span className="book-info-ic"><PinIc /></span><span className="book-info-lbl">{t.location}</span><span className="book-info-val">{b.location}</span></li>
        <li><span className="book-info-ic"><CoinIc /></span><span className="book-info-lbl">{t.estCost}</span><span className="book-info-val">{b.price}</span></li>
        <li><span className="book-info-ic"><WalletIc /></span><span className="book-info-lbl">{t.payment}</span><span className="book-info-val">{b.payment}</span></li>
        <li><span className="book-info-ic"><HashIc /></span><span className="book-info-lbl">{t.bookingId}</span><span className="book-info-val">{b.ref}</span></li>
      </ul>

      <div className="book-detail-block">
        <h4>{t.description}</h4>
        <p className="book-detail-desc">{b.description}</p>
      </div>

      <div className="book-detail-block">
        <h4>{t.photos}</h4>
        <div className="book-detail-photos">
          {b.photos.map((id, i) => (
            <span key={i} className="book-photo">
              <img src={px(id)} alt="" loading="lazy" onError={hideImg} />
            </span>
          ))}
          <button className="book-photo-add"><PlusIc /><span>{t.addMore}</span></button>
        </div>
      </div>

      <div className="book-detail-actions">
        {active ? (
          <>
            <button className="book-act-cancel">{t.cancelBooking}</button>
            <button className="book-act-resched"><RefreshIc /> {t.reschedule}</button>
          </>
        ) : (
          <button className="book-act-resched"><RefreshIc /> {t.bookAgain}</button>
        )}
        <button className="book-act-contact"><ChatDotsIc /> {t.contactProvider}</button>
      </div>
    </div>
  )
}

/* ---- main ------------------------------------------------------------- */
export default function BookingsScreen() {
  const { t } = useLang()
  const b = t.book
  const [tab, setTab] = useState('all')
  const [activeId, setActiveId] = useState(BOOKINGS[0].id)
  const [detailOpen, setDetailOpen] = useState(false)

  const list = BOOKINGS.filter(TAB_MATCH[tab])
  const active = BOOKINGS.find((x) => x.id === activeId) || list[0] || BOOKINGS[0]
  const count = (k) => BOOKINGS.filter(TAB_MATCH[k]).length

  const open = (id) => { setActiveId(id); setDetailOpen(true) }

  return (
    <div className={`book${detailOpen ? ' book-detail-open' : ''}`}>
      <header className="book-head">
        <div className="book-head-text">
          <h1>{b.title}</h1>
          <p>{b.subtitle}</p>
        </div>
        <div className="book-head-tools">
          <div className="book-search">
            <SearchIc />
            <input type="text" placeholder={b.searchPlaceholder} />
          </div>
          <button className="book-filter"><FilterIc /> {b.filter}</button>
        </div>
      </header>

      <div className="book-tabs">
        {TAB_KEYS.map((k) => {
          const Ic = TAB_ICON[k]
          return (
            <button key={k} className={`book-tab${tab === k ? ' active' : ''}`} onClick={() => setTab(k)}>
              <Ic /> <span>{b.tabs[k]}</span>
              <span className="book-tab-count">{count(k)}</span>
            </button>
          )
        })}
      </div>

      <div className="book-cols">
        <div className="book-list">
          {list.length ? (
            list.map((x) => (
              <BookingCard
                key={x.id}
                b={x}
                active={x.id === activeId}
                statusLabel={b.status[x.status]}
                jobsLabel={b.jobs}
                onClick={() => open(x.id)}
              />
            ))
          ) : (
            <div className="book-empty">
              <span className="book-empty-ic"><CalendarIc /></span>
              <h3>{b.empty}</h3>
              <p>{b.emptySub}</p>
            </div>
          )}
        </div>

        <aside className="book-detail">
          <DetailPanel b={active} t={b} onBack={() => setDetailOpen(false)} />
        </aside>
      </div>
    </div>
  )
}

