import { useLang } from './i18n.jsx'
import { dashImages, serviceIcons } from './dashImages.js'

/* ---- ui icons ---------------------------------------------------------- */
function SearchIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  )
}
function SlidersIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  )
}
function PinIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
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
function UserIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c0-3.4 3-5.5 7-5.5s7 2.1 7 5.5" />
    </svg>
  )
}
function StarIc() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" />
    </svg>
  )
}
function HeartIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20s-7-4.6-9.2-9C1.4 8 3 4.8 6.2 4.8c2 0 3.2 1.2 3.8 2.2.6-1 1.8-2.2 3.8-2.2 3.2 0 4.8 3.2 3.4 6.2C19 15.4 12 20 12 20z" />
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

/* Sample-only data (frontend prototype — no backend). */
const WORKERS = [
  { id: 1, name: 'Imran Ali', trade: 'Electrician', rating: 4.9, jobs: 320, price: 800, hue: 262, photo: 'https://i.pravatar.cc/160?img=12' },
  { id: 2, name: 'Bilal Ahmed', trade: 'Plumber', rating: 4.8, jobs: 210, price: 700, hue: 200, photo: 'https://i.pravatar.cc/160?img=13' },
  { id: 3, name: 'Ayesha Khan', trade: 'Home Cleaning', rating: 5.0, jobs: 415, price: 1200, hue: 330, photo: 'https://i.pravatar.cc/160?img=45' },
  { id: 4, name: 'Usman Tariq', trade: 'Carpenter', rating: 4.7, jobs: 158, price: 950, hue: 30, photo: 'https://i.pravatar.cc/160?img=33' },
]

function initials(name) {
  return name.split(' ').map((w) => w[0]).slice(0, 2).join('')
}

// If a placeholder photo fails to load, hide it so the tinted background shows.
function hideImg(e) {
  e.currentTarget.style.display = 'none'
}
export default function DashboardHome({ city, onOpenNotifications }) {
  const { t } = useLang()
  const d = t.dash
  const cityName = city?.name || 'Lahore'
  const region = city?.region || 'Punjab'

  return (
    <div className="dash">
      <header className="dash-top">
        <button className="dash-loc">
          <span className="dash-loc-ic"><PinIc /></span>
          <span className="dash-loc-text">
            <span className="dash-loc-city">{cityName} <Chevron /></span>
            <span className="dash-loc-sub">{region} · {d.changeLocation}</span>
          </span>
        </button>
        <div className="dash-top-actions">
          <button className="dash-bell" aria-label="Notifications" onClick={onOpenNotifications}>
            <BellIc />
            <span className="dash-dot" />
          </button>
          <button className="dash-avatar" aria-label="Account">
            <UserIc />
          </button>
        </div>
      </header>

      <div className="dash-greet">
        <h1>{d.greetingHi} 👋</h1>
        <p>{d.greetingSub}</p>
      </div>

      <div className="dash-search-row">
        <button className="dash-search">
          <SearchIc />
          <span>{d.search}</span>
        </button>
        <button className="dash-filter" aria-label="Filters">
          <SlidersIc />
        </button>
      </div>

      <div className="dash-banner">
        <img className="dash-banner-img" src={dashImages.banner} alt="" onError={hideImg} />
        <div className="dash-banner-text">
          <span className="dash-banner-tag"><StarIc /> {d.bannerTag}</span>
          <h2>
            {d.bannerTitle}{' '}
            <span className="dash-banner-accent">{d.bannerTitleAccent}</span>
          </h2>
          <p>{d.bannerSub}</p>
          <span className="dash-banner-cta">{d.bannerCta}</span>
          {/* desktop-only integrated search (hidden on mobile) */}
          <div className="dash-banner-search">
            <span className="dash-banner-search-field">
              <SearchIc />
              <span>{d.search}</span>
            </span>
            <button className="dash-banner-search-filter" aria-label="Filters">
              <SlidersIc />
            </button>
            <button className="dash-banner-search-btn">{d.searchBtn}</button>
          </div>
        </div>
        <span className="dash-banner-pros" aria-hidden="true">
          <span className="dash-banner-pros-avs">
            <i style={{ background: 'hsl(262 70% 88%)' }} />
            <i style={{ background: 'hsl(200 70% 85%)' }} />
            <i style={{ background: 'hsl(330 70% 88%)' }} />
          </span>
          <span className="dash-banner-pros-text">
            <b>{d.prosCount}</b> {d.prosLabel}
          </span>
        </span>
        <span className="dash-banner-dots" aria-hidden="true">
          <i className="on" /><i /><i />
        </span>
      </div>
      {/* featured 2×2 cards */}
      <ul className="dash-featured">
        {d.featured.map((f) => {
          return (
            <li key={f.key} className={`dash-feat dash-feat-${f.key}`}>
              <button className="dash-feat-btn">
                <span className="dash-feat-chev"><Chevron /></span>
                <span className="dash-feat-ic">
                  <img src={serviceIcons[f.key]} alt="" loading="lazy" onError={hideImg} />
                </span>
                <span className="dash-feat-name">{f.name}</span>
                <span className="dash-feat-sub">{f.sub}</span>
                <img
                  className="dash-feat-img"
                  src={dashImages.featured[f.key]}
                  alt=""
                  loading="lazy"
                  onError={hideImg}
                />
              </button>
            </li>
          )
        })}
      </ul>

      <div className="dash-sec-head">
        <h3>{d.servicesTitle}</h3>
        <button className="dash-seeall">{d.seeAll} <Chevron /></button>
      </div>
      <ul className="dash-services">
        {d.services.map((s) => {
          return (
            <li key={s.key}>
              <button className="dash-service">
                <span className="dash-service-ic">
                  <img src={serviceIcons[s.key]} alt="" loading="lazy" onError={hideImg} />
                </span>
                <span className="dash-service-name">{s.name}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="dash-saved">
        <div className="dash-saved-search">
          <SearchIc />
          <span>{d.savedTitle}</span>
        </div>
        {d.savedPlaces.map((p, i) => (
          <button className="dash-place" key={i}>
            <span className="dash-place-ic">
              <PinIc />
            </span>
            <span className="dash-place-text">
              <span className="dash-place-name">{p.name}</span>
              <span className="dash-place-detail">{p.detail}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="dash-sec-head">
        <h3>{d.topTitle}</h3>
        <button className="dash-seeall">{d.seeAll} <Chevron /></button>
      </div>
      <ul className="dash-workers">
        {WORKERS.map((w) => (
          <li key={w.id}>
            <div className="dash-worker">
              <button className="dash-worker-fav" aria-label="Save"><HeartIc /></button>
              <span
                className="dash-worker-av"
                style={{ background: `hsl(${w.hue} 70% 93%)`, color: `hsl(${w.hue} 55% 42%)` }}
              >
                <img src={w.photo} alt="" loading="lazy" onError={hideImg} />
                {initials(w.name)}
              </span>
              <span className="dash-worker-name">{w.name}</span>
              <span className="dash-worker-trade">{w.trade}</span>
              <span className="dash-worker-meta">
                <StarIc /> {w.rating.toFixed(1)} · {w.jobs}+ {d.jobsDone}
              </span>
              <span className="dash-worker-price">
                Rs {w.price}
                <small>{d.perVisit}</small>
              </span>
              <button className="dash-worker-book">{d.book}</button>
            </div>
          </li>
        ))}
      </ul>

      {/* popular services — always last */}
      <div className="dash-sec-head">
        <h3>{d.popularTitle}</h3>
        <button className="dash-seeall">{d.seeAll} <Chevron /></button>
      </div>
      <ul className="dash-popular">
        {d.popular.map((p) => (
          <li key={p.key}>
            <button className="dash-pop">
              <span className="dash-pop-img">
                <img src={dashImages.popular[p.key]} alt="" loading="lazy" onError={hideImg} />
              </span>
              <span className="dash-pop-body">
                <span className="dash-pop-text">
                  <span className="dash-pop-name">{p.name}</span>
                  <span className="dash-pop-price">{p.price}</span>
                </span>
                <span className="dash-pop-chev"><Chevron /></span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}



