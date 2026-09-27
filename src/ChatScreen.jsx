import { useState } from 'react'
import { useLang } from './i18n.jsx'

/* ---- icons ------------------------------------------------------------- */
function SearchIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
    </svg>
  )
}
function ComposeIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4L18.5 9.5a2 2 0 0 0-2.8-2.8L5 17.2V20z" /><path d="M14 6.5l3.5 3.5" />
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
function PhoneIc() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  )
}
function VideoIc() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="13" height="12" rx="2.5" /><path d="M16 10l5-3v10l-5-3z" />
    </svg>
  )
}
function MoreIc() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" stroke="none" aria-hidden="true">
      <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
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
function CheckIc() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 13l4 4 6-8M11 15l1.5 1.5 6-8" />
    </svg>
  )
}
function ProfileIc() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.4 3-5.5 7-5.5s7 2.1 7 5.5" />
    </svg>
  )
}
function BoltIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  )
}
function ClockIc() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" />
    </svg>
  )
}
function PinIc() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" />
    </svg>
  )
}
function PhotoIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.6" /><path d="M5 18l5-4 4 3 3-2 2 3" />
    </svg>
  )
}
function FileIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z" /><path d="M13 3v6h6" />
    </svg>
  )
}
function TagIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12l9-9 9 9-9 9-9-9z" /><circle cx="9" cy="9" r="1.4" />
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
function PlusIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
function SmileIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M8.5 14a4 4 0 0 0 7 0" /><path d="M9 9.5h.01M15 9.5h.01" />
    </svg>
  )
}
function ClipIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 6" />
    </svg>
  )
}
function SendIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M4 3l17 9L4 21l3-9-3-9z" />
    </svg>
  )
}
function MailIc() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M4 7l8 6 8-6" />
    </svg>
  )
}
function VerifiedTick() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 2l2.4 1.8 3 .1 1 2.8 2.4 1.7-.9 2.9.9 2.9-2.4 1.7-1 2.8-3 .1L12 22l-2.4-1.8-3-.1-1-2.8L3.2 15.5l.9-2.9-.9-2.9L5.6 8l1-2.8 3-.1L12 2z" />
      <path d="M8.5 12l2.2 2.2 4.3-4.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
/* ---- sample data ------------------------------------------------------ */
const av = (n) => `https://i.pravatar.cc/240?img=${n}`
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`

const CHATS = [
  {
    id: 'imran', name: 'Imran Ali', role: 'Electrician', img: av(12), online: true, unread: 2, time: '2m',
    last: 'I can reach by 3 PM today, is that okay?', rating: 4.9, jobs: 312, since: '2021',
    phone: '+92 300 1234567', email: 'imran.ali@gharwork.pk', location: 'DHA Phase 5, Lahore',
    about: 'Certified electrician with 8+ years of experience in home wiring, switchboard repair and appliance installation. Available for same-day service across Lahore.',
    services: ['Wiring', 'Switchboards', 'Appliance Install', 'Lighting'],
    reviews: [
      { name: 'Hassan R.', rating: 5, text: 'Very professional and quick. Fixed my wiring in 30 minutes.', img: av(51) },
      { name: 'Fatima Z.', rating: 5, text: 'On time and neat work. Highly recommended.', img: av(44) },
    ],
  },
  {
    id: 'ayesha', name: 'Ayesha Khan', role: 'Home Cleaning', img: av(45), online: true, unread: 1, time: '18m',
    last: 'Sure, I will bring the supplies.', rating: 4.8, jobs: 198, since: '2022',
    phone: '+92 301 2345678', email: 'ayesha.khan@gharwork.pk', location: 'Gulberg III, Lahore',
    about: 'Detail-oriented home cleaning specialist. Deep cleaning, kitchen and bathroom sanitisation with eco-friendly supplies.',
    services: ['Deep Clean', 'Kitchen', 'Bathroom', 'Sofa Cleaning'],
    reviews: [
      { name: 'Sana M.', rating: 5, text: 'My home has never been this clean. Amazing service!', img: av(20) },
      { name: 'Ali H.', rating: 4, text: 'Good work, arrived slightly late but very thorough.', img: av(15) },
    ],
  },
  {
    id: 'bilal', name: 'Bilal Ahmed', role: 'Plumber', img: av(13), online: false, unread: 0, time: '1h',
    last: 'Thank you for the booking! 👍', rating: 4.7, jobs: 256, since: '2020',
    phone: '+92 302 3456789', email: 'bilal.ahmed@gharwork.pk', location: 'Model Town, Lahore',
    about: 'Experienced plumber handling leaks, drainage, water motors and fittings. Emergency callouts available.',
    services: ['Leak Repair', 'Drainage', 'Water Motor', 'Fittings'],
    reviews: [
      { name: 'Usama K.', rating: 5, text: 'Solved a leak two others could not. Great job.', img: av(8) },
      { name: 'Rabia S.', rating: 4, text: 'Fair pricing and honest advice.', img: av(31) },
    ],
  },
  {
    id: 'usman', name: 'Usman Tariq', role: 'Carpenter', img: av(33), online: false, unread: 0, time: '3h',
    last: 'The wardrobe is ready for delivery.', rating: 4.9, jobs: 141, since: '2021',
    phone: '+92 303 4567890', email: 'usman.tariq@gharwork.pk', location: 'Johar Town, Lahore',
    about: 'Custom furniture and woodwork expert. Wardrobes, kitchen cabinets, repairs and polishing.',
    services: ['Furniture', 'Cabinets', 'Repairs', 'Polishing'],
    reviews: [
      { name: 'Zain A.', rating: 5, text: 'Beautiful wardrobe, exactly as designed.', img: av(52) },
      { name: 'Nida F.', rating: 5, text: 'True craftsman. Worth every rupee.', img: av(24) },
    ],
  },
  {
    id: 'sara', name: 'Sara Khan', role: 'AC Repair', img: av(47), online: false, unread: 0, time: '1d',
    last: 'Okay, see you tomorrow morning.', rating: 4.6, jobs: 89, since: '2023',
    phone: '+92 304 5678901', email: 'sara.khan@gharwork.pk', location: 'Bahria Town, Lahore',
    about: 'AC servicing, gas refilling and installation specialist for split and window units.',
    services: ['AC Service', 'Gas Refill', 'Installation', 'Repair'],
    reviews: [
      { name: 'Bilal N.', rating: 5, text: 'Quick AC service before summer, works like new.', img: av(60) },
      { name: 'Hira J.', rating: 4, text: 'Knowledgeable and polite.', img: av(41) },
    ],
  },
]

const MESSAGES = [
  { id: 1, from: 'them', text: 'Assalam-o-Alaikum! I saw your booking request for electrical wiring check.', time: '2:10 PM' },
  { id: 2, from: 'me', text: 'Walaikum Assalam. Yes, a few switches in the living room are not working.', time: '2:12 PM' },
  { id: 3, from: 'them', text: 'No problem, I can fix that. Can you share a photo of the switchboard?', time: '2:13 PM' },
  { id: 4, from: 'me', text: 'Sure, here it is.', time: '2:15 PM' },
  { id: 5, from: 'me', type: 'image', src: px(5691588), time: '2:15 PM' },
  { id: 6, from: 'them', text: 'Got it. This is a common loose-wiring issue. I can reach by 3 PM today, is that okay?', time: '2:17 PM' },
  { id: 7, from: 'them', type: 'booking', time: '2:18 PM' },
]

function hideImg(e) { e.currentTarget.style.display = 'none' }

/* ---- convo row -------------------------------------------------------- */
function ConvoRow({ c, active, onClick }) {
  return (
    <button className={`chat-convo${active ? ' active' : ''}`} onClick={onClick}>
      <span className="chat-convo-av">
        <img src={c.img} alt="" loading="lazy" onError={hideImg} />
        {c.online ? <span className="chat-convo-online" /> : null}
      </span>
      <span className="chat-convo-text">
        <span className="chat-convo-top">
          <span className="chat-convo-name">{c.name}</span>
          <span className="chat-convo-time">{c.time}</span>
        </span>
        <span className="chat-convo-bottom">
          <span className="chat-convo-last">{c.last}</span>
          {c.unread ? <span className="chat-convo-badge">{c.unread}</span> : null}
        </span>
      </span>
    </button>
  )
}

function Stars({ n }) {
  return (
    <span className="chat-stars" aria-label={`${n} stars`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={i < Math.round(n) ? 'on' : ''}><StarIc /></span>
      ))}
    </span>
  )
}

/* ---- profile detail view --------------------------------------------- */
function ProfileView({ p, c, onBack, onMessage }) {
  return (
    <section className="chat-prof">
      <header className="chat-prof-head">
        <button className="chat-back" onClick={onBack} aria-label="Back"><BackIc /></button>
        <span className="chat-prof-head-title">{c.profile}</span>
      </header>
      <div className="chat-prof-body">
        <div className="chat-prof-top">
          <span className="chat-prof-av">
            <img src={p.img} alt="" onError={hideImg} />
            {p.online ? <span className="chat-convo-online" /> : null}
          </span>
          <h2 className="chat-prof-name">{p.name}</h2>
          <span className="chat-prof-role">{p.role}</span>
          <span className="chat-prof-verified"><VerifiedTick /> {c.verified}</span>
          <div className="chat-prof-metrics">
            <div className="chat-prof-metric">
              <span className="chat-prof-metric-val"><StarIc /> {p.rating}</span>
              <span className="chat-prof-metric-lbl">{c.reviews}</span>
            </div>
            <div className="chat-prof-metric">
              <span className="chat-prof-metric-val">{p.jobs}</span>
              <span className="chat-prof-metric-lbl">{c.jobsDone}</span>
            </div>
            <div className="chat-prof-metric">
              <span className="chat-prof-metric-val">{p.since}</span>
              <span className="chat-prof-metric-lbl">{c.memberSince}</span>
            </div>
          </div>
          <div className="chat-prof-cta">
            <button className="chat-prof-msg" onClick={onMessage}><ChatDotsIc /> {c.message}</button>
            <button className="chat-prof-callbtn" aria-label={c.call}><PhoneIc /></button>
            <button className="chat-prof-callbtn" aria-label={c.video}><VideoIc /></button>
          </div>
        </div>

        <div className="chat-prof-card">
          <h3>{c.about}</h3>
          <p className="chat-prof-about">{p.about}</p>
        </div>

        <div className="chat-prof-card">
          <h3>{c.contactDetails}</h3>
          <ul className="chat-prof-info">
            <li><span className="chat-prof-info-ic"><PhoneIc /></span><span className="chat-prof-info-lbl">{c.phone}</span><span className="chat-prof-info-val">{p.phone}</span></li>
            <li><span className="chat-prof-info-ic"><MailIc /></span><span className="chat-prof-info-lbl">{c.email}</span><span className="chat-prof-info-val">{p.email}</span></li>
            <li><span className="chat-prof-info-ic"><PinIc /></span><span className="chat-prof-info-lbl">{c.location}</span><span className="chat-prof-info-val">{p.location}</span></li>
            <li><span className="chat-prof-info-ic"><ClockIc /></span><span className="chat-prof-info-lbl">{c.responseTime}</span><span className="chat-prof-info-val">{c.responseValue}</span></li>
          </ul>
        </div>

        <div className="chat-prof-card">
          <h3>{c.services}</h3>
          <div className="chat-prof-chips">
            {p.services.map((s) => <span key={s} className="chat-prof-chip">{s}</span>)}
          </div>
        </div>

        <div className="chat-prof-card">
          <h3>{c.currentBooking}</h3>
          <div className="chat-info-booking">
            <span className="chat-info-booking-ic"><TagIc /></span>
            <div className="chat-info-booking-text">
              <span className="chat-info-booking-title">{p.role}</span>
              <span className="chat-info-booking-time"><ClockIc /> Today, 3:00 PM</span>
            </div>
            <span className="chat-info-booking-tag">{c.pending}</span>
          </div>
          <button className="chat-info-link">{c.viewDetails}</button>
        </div>

        <div className="chat-prof-card">
          <div className="chat-info-block-head">
            <h3>{c.reviews}</h3>
            <button className="chat-info-viewall">{c.viewAll}</button>
          </div>
          <ul className="chat-prof-reviews">
            {p.reviews.map((r, i) => (
              <li key={i}>
                <img src={r.img} alt="" loading="lazy" onError={hideImg} />
                <div className="chat-prof-review-text">
                  <div className="chat-prof-review-top">
                    <span className="chat-prof-review-name">{r.name}</span>
                    <Stars n={r.rating} />
                  </div>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="chat-prof-card">
          <div className="chat-info-block-head">
            <h3>{c.sharedMedia}</h3>
            <button className="chat-info-viewall">{c.viewAll}</button>
          </div>
          <div className="chat-info-media">
            {[5691588, 5463580, 34054464].map((id) => (
              <span key={id} className="chat-info-media-item">
                <img src={px(id)} alt="" loading="lazy" onError={hideImg} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---- main ------------------------------------------------------------- */
export default function ChatScreen() {
  const { t } = useLang()
  const c = t.chats
  const [activeId, setActiveId] = useState(CHATS[0].id)
  const [threadOpen, setThreadOpen] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [filter, setFilter] = useState(0)
  const active = CHATS.find((x) => x.id === activeId) || CHATS[0]

  const openThread = (id) => { setActiveId(id); setShowProfile(false); setThreadOpen(true) }

  const view = showProfile ? 'view-profile' : threadOpen ? 'view-thread' : ''

  return (
    <div className={`chat ${view}`.trim()}>
      {/* -------- panel 1: conversation list -------- */}
      <section className="chat-list">
        <header className="chat-list-head">
          <div className="chat-list-title">
            <h1>{c.title}</h1>
            <span className="chat-list-count">{CHATS.length}</span>
          </div>
          <button className="chat-compose" aria-label={c.title}><ComposeIc /></button>
        </header>
        <div className="chat-search">
          <SearchIc />
          <input type="text" placeholder={c.searchPlaceholder} />
        </div>
        <div className="chat-filters">
          {c.filters.map((f, i) => (
            <button key={f} className={`chat-filter${filter === i ? ' active' : ''}`} onClick={() => setFilter(i)}>{f}</button>
          ))}
        </div>
        <div className="chat-convos">
          {CHATS.map((x) => (
            <ConvoRow key={x.id} c={x} active={x.id === activeId} onClick={() => openThread(x.id)} />
          ))}
        </div>
      </section>

      {/* -------- panel 2: thread -------- */}
      <section className="chat-thread">
        <header className="chat-thread-head">
          <button className="chat-back" onClick={() => setThreadOpen(false)} aria-label="Back"><BackIc /></button>
          <button className="chat-thread-peer" onClick={() => setShowProfile(true)}>
            <span className="chat-thread-av">
              <img src={active.img} alt="" onError={hideImg} />
              {active.online ? <span className="chat-convo-online" /> : null}
            </span>
            <span className="chat-thread-id">
              <span className="chat-thread-name">{active.name}</span>
              <span className="chat-thread-status">{active.online ? c.online : active.role}</span>
            </span>
          </button>
          <div className="chat-thread-actions">
            <button aria-label={c.call}><PhoneIc /></button>
            <button aria-label={c.video}><VideoIc /></button>
            <button onClick={() => setShowProfile(true)} aria-label={c.profile}><MoreIc /></button>
          </div>
        </header>

        <div className="chat-msgs">
          <div className="chat-day"><span>{c.today}</span></div>
          {MESSAGES.map((m) => {
            if (m.type === 'image') {
              return (
                <div key={m.id} className={`chat-msg ${m.from}`}>
                  <div className="chat-bubble chat-bubble-img">
                    <img src={m.src} alt="" loading="lazy" onError={hideImg} />
                    <span className="chat-time">{m.time} <CheckIc /></span>
                  </div>
                </div>
              )
            }
            if (m.type === 'booking') {
              return (
                <div key={m.id} className={`chat-msg ${m.from}`}>
                  <div className="chat-booking">
                    <div className="chat-booking-head">
                      <span className="chat-booking-ic"><TagIc /></span>
                      <div className="chat-booking-headtext">
                        <span className="chat-booking-title">{c.bookingRequest}</span>
                        <span className="chat-booking-sub">{active.role}</span>
                      </div>
                    </div>
                    <div className="chat-booking-rows">
                      <div className="chat-booking-row"><ClockIc /><span>Today, 3:00 PM</span></div>
                      <div className="chat-booking-row"><PinIc /><span>DHA Phase 5, Lahore</span></div>
                      <div className="chat-booking-row chat-booking-price"><span>{c.estimatedLabel}</span><strong>Rs 1,200</strong></div>
                    </div>
                    <div className="chat-booking-btns">
                      <button className="chat-booking-ghost">{c.viewDetails}</button>
                      <button className="chat-booking-primary">{c.confirmBooking}</button>
                    </div>
                  </div>
                </div>
              )
            }
            return (
              <div key={m.id} className={`chat-msg ${m.from}`}>
                <div className="chat-bubble">
                  <p>{m.text}</p>
                  <span className="chat-time">{m.time}{m.from === 'me' ? <CheckIc /> : null}</span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="chat-composer">
          <button className="chat-composer-btn" aria-label="Attach"><ClipIc /></button>
          <div className="chat-composer-field">
            <input type="text" placeholder={c.typeMsg} />
            <button className="chat-composer-emoji" aria-label="Emoji"><SmileIc /></button>
          </div>
          <button className="chat-composer-send" aria-label="Send"><SendIc /></button>
        </div>
      </section>

      {/* -------- profile detail (replaces thread) -------- */}
      <ProfileView p={active} c={c} onBack={() => setShowProfile(false)} onMessage={() => setShowProfile(false)} />
    </div>
  )
}


