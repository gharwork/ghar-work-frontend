import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'
import { localDate, money, serviceById, serviceName } from './catalogue.js'
import { useWorkspace } from './workspace.jsx'
import { EmptyState, Modal, PageHeading, useCopy, useUi } from './Ui.jsx'
import Icon from './Icons.jsx'

function SummaryCard({ icon, label, value, tone }) {
  return (
    <div className="gw-summary-card">
      <span className={`gw-category-icon tone-${tone}`}>
        <Icon name={icon} size={24} />
      </span>
      <div>
        <span>{label}</span>
        <strong>{String(value).padStart(2, '0')}</strong>
      </div>
    </div>
  )
}

export function Bookings({ onService, onBrowse }) {
  const { data, update } = useWorkspace()
  const { lang } = useLang()
  const copy = useCopy()
  const { notify } = useUi()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [remove, setRemove] = useState(null)
  const [sort, setSort] = useState('newest')
  const upcoming = data.drafts.filter(
    (draft) => draft.date >= localDate()
  ).length
  const matches = data.drafts
    .filter(
      (draft) =>
        (filter === 'all' ||
          (filter === 'upcoming'
            ? draft.date >= localDate()
            : draft.date < localDate())) &&
        `${serviceName(serviceById(draft.serviceId), lang)} ${draft.area} ${draft.notes}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    )
    .sort((first, second) =>
      sort === 'date'
        ? first.date.localeCompare(second.date)
        : second.createdAt.localeCompare(first.createdAt)
    )
  return (
    <div className="gw-standard-page">
      <PageHeading
        eyebrow={copy('YOUR PLANS, IN ONE PLACE', 'آپ کے منصوبے، ایک جگہ')}
        title={copy('A little more organised.', 'اب پہلے سے زیادہ منظم۔')}
        description={copy(
          'Keep track of the things you want to get done at home.',
          'گھر کے کاموں کے منصوبے ایک جگہ رکھیں۔'
        )}
      >
        <button className="gw-button gw-primary" onClick={onBrowse}>
          <Icon name="plus" size={17} />
          {copy('Plan a service', 'سروس کا منصوبہ بنائیں')}
        </button>
      </PageHeading>
      <div className="gw-summary-grid">
        <SummaryCard
          icon="calendar"
          label={copy('Saved drafts', 'محفوظ ڈرافٹس')}
          value={data.drafts.length}
          tone="purple"
        />
        <SummaryCard
          icon="clock"
          label={copy('Upcoming preferred dates', 'آنے والی پسندیدہ تاریخیں')}
          value={upcoming}
          tone="blue"
        />
        <SummaryCard
          icon="heart"
          label={copy('Saved services', 'محفوظ سروسز')}
          value={data.favorites.length}
          tone="peach"
        />
      </div>
      <div className="gw-notice gw-bookings-notice">
        <Icon name="info" />
        <p>
          {copy(
            'These are local booking drafts, not confirmed appointments. No requests have been sent to professionals.',
            'یہ مقامی ڈرافٹس ہیں، تصدیق شدہ بکنگ نہیں۔ کاریگروں کو درخواست ارسال نہیں ہوئی۔'
          )}
        </p>
      </div>
      <section className="gw-panel">
        <div className="gw-panel-toolbar">
          <div className="gw-filter-chips">
            {[
              ['all', copy('All drafts', 'تمام ڈرافٹس')],
              ['upcoming', copy('Upcoming dates', 'آنے والی تاریخیں')],
              ['past', copy('Past dates', 'گزری تاریخیں')],
            ].map(([key, label]) => (
              <button
                key={key}
                className={filter === key ? 'active' : ''}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="gw-catalogue-search">
            <Icon name="search" size={17} />
            <input
              type="search"
              aria-label={copy('Search drafts', 'ڈرافٹس تلاش کریں')}
              placeholder={copy('Search drafts...', 'ڈرافٹس تلاش کریں...')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
        <div className="gw-draft-list-head">
          <span role="status">
            {matches.length} {copy('drafts', 'ڈرافٹس')}
          </span>
          <label className="gw-sort">
            <select
              aria-label={copy('Sort drafts', 'ڈرافٹس کی ترتیب')}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="newest">{copy('Newest first', 'نئے پہلے')}</option>
              <option value="date">
                {copy('Preferred date', 'پسندیدہ تاریخ')}
              </option>
            </select>
          </label>
        </div>
        {matches.length ? (
          <div className="gw-draft-list">
            {matches.map((draft) => {
              const service = serviceById(draft.serviceId)
              return (
                <article className="gw-draft-card" key={draft.id}>
                  <span className={`gw-category-icon tone-${service.tone}`}>
                    <Icon name={service.icon} size={26} />
                  </span>
                  <div className="gw-draft-info">
                    <span className="gw-draft-label">
                      {copy('LOCAL DRAFT', 'مقامی ڈرافٹ')}
                    </span>
                    <h3>{serviceName(service, lang)}</h3>
                    <p>
                      <Icon name="pin" size={14} />
                      {draft.area}
                    </p>
                  </div>
                  <div className="gw-draft-date">
                    <span>
                      <Icon name="calendar" size={15} />
                      {new Date(`${draft.date}T12:00:00`).toLocaleDateString(
                        lang === 'ur' ? 'ur-PK' : 'en-PK',
                        { day: 'numeric', month: 'short', year: 'numeric' }
                      )}
                    </span>
                    <small>
                      <Icon name="clock" size={14} />
                      {draft.time}
                    </small>
                    {draft.date < localDate() && (
                      <small className="gw-expired">
                        {copy('Choose a new date', 'نئی تاریخ منتخب کریں')}
                      </small>
                    )}
                  </div>
                  <div className="gw-draft-cost">
                    <strong>{money(service.price)}</strong>
                    <small>{copy('starting estimate', 'ابتدائی تخمینہ')}</small>
                  </div>
                  <div className="gw-draft-actions">
                    <button
                      className="gw-button gw-secondary"
                      onClick={() => onService(service, draft)}
                    >
                      {copy('View / edit', 'دیکھیں / تبدیل کریں')}
                      <Icon name="arrow" size={15} />
                    </button>
                    <button
                      className="gw-icon-button"
                      aria-label={`${copy('Delete draft for', 'ڈرافٹ حذف کریں')} ${serviceName(service, lang)}`}
                      onClick={() => setRemove(draft)}
                    >
                      <Icon name="trash" size={17} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon="calendar"
            title={copy(
              data.drafts.length
                ? 'No matching drafts.'
                : 'Your next home project starts here.',
              data.drafts.length
                ? 'کوئی ڈرافٹ نہیں ملا۔'
                : 'اگلے گھریلو کام کی شروعات یہاں۔'
            )}
            description={copy(
              data.drafts.length
                ? 'Try a different search or change the date filter.'
                : 'Find a service you like, choose the details, and save a plan for later.',
              'سروس منتخب کریں، تفصیلات دیں اور منصوبہ محفوظ کریں۔'
            )}
            action={copy(
              data.drafts.length ? 'Reset filters' : 'Explore services',
              data.drafts.length ? 'فلٹرز ہٹائیں' : 'سروسز دیکھیں'
            )}
            onAction={() =>
              data.drafts.length ? (setQuery(''), setFilter('all')) : onBrowse()
            }
          />
        )}
      </section>
      {remove && (
        <Modal
          title={copy('Remove this draft?', 'یہ ڈرافٹ حذف کریں؟')}
          onClose={() => setRemove(null)}
        >
          <div className="gw-confirm-body">
            <p>
              {copy(
                'This removes the draft from this browser. It does not cancel any real appointment.',
                'یہ صرف اس براؤزر کا ڈرافٹ حذف کرے گا، کسی حقیقی بکنگ کو منسوخ نہیں کرے گا۔'
              )}
            </p>
            <footer className="gw-modal-actions">
              <button
                className="gw-button gw-secondary"
                onClick={() => setRemove(null)}
              >
                {copy('Keep draft', 'ڈرافٹ رکھیں')}
              </button>
              <button
                className="gw-button gw-danger"
                onClick={() => {
                  update((previous) => ({
                    drafts: previous.drafts.filter(
                      (draft) => draft.id !== remove.id
                    ),
                    readEvents: previous.readEvents.filter(
                      (id) => id !== remove.id
                    ),
                  }))
                  setRemove(null)
                  notify(
                    copy(
                      'Draft removed from this device.',
                      'ڈرافٹ اس ڈیوائس سے حذف ہوگیا۔'
                    )
                  )
                }}
              >
                {copy('Remove draft', 'ڈرافٹ حذف کریں')}
              </button>
            </footer>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function Account({ userName, onNavigate, onLogout, onChooseCity }) {
  const { data, user, city } = useWorkspace()
  const copy = useCopy()
  const [signOut, setSignOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const name = userName?.trim() || copy('Your personal space', 'آپ کی ذاتی جگہ')
  return (
    <div className="gw-standard-page">
      <PageHeading
        eyebrow={copy('MAKE YOURSELF AT HOME', 'اپنی جگہ پر خوش آمدید')}
        title={copy('A space that is yours.', 'ایک جگہ صرف آپ کی۔')}
        description={copy(
          'Your details, your preferences, and the things you have saved.',
          'آپ کی تفصیلات، ترجیحات اور محفوظ چیزیں۔'
        )}
      />
      <section className="gw-profile-banner">
        <span className="gw-avatar gw-avatar-large">
          {userName ? (
            userName.slice(0, 2).toUpperCase()
          ) : (
            <Icon name="user" size={34} />
          )}
        </span>
        <div>
          <span className="gw-eyebrow">
            {user
              ? copy('YOUR ACCOUNT', 'آپ کا اکاؤنٹ')
              : copy('GUEST WORKSPACE', 'مہمان ورک اسپیس')}
          </span>
          <h2>{name}</h2>
          <p>
            {user?.email ||
              copy(
                'Browse, plan and keep your home life organised.',
                'سروسز دیکھیں، منصوبہ بنائیں اور منظم رہیں۔'
              )}
          </p>
        </div>
        <button
          className="gw-button gw-secondary"
          onClick={() => onNavigate('settings')}
        >
          <Icon name="settings" size={17} />
          {copy('Preferences', 'ترجیحات')}
        </button>
      </section>
      <div className="gw-summary-grid">
        <SummaryCard
          icon="calendar"
          label={copy('Booking drafts', 'بکنگ ڈرافٹس')}
          value={data.drafts.length}
          tone="purple"
        />
        <SummaryCard
          icon="heart"
          label={copy('Saved services', 'محفوظ سروسز')}
          value={data.favorites.length}
          tone="peach"
        />
        <SummaryCard
          icon="pin"
          label={copy('Preferred city', 'پسندیدہ شہر')}
          value={city ? 1 : 0}
          tone="green"
        />
      </div>
      <div className="gw-account-columns">
        <section className="gw-panel gw-padded-panel">
          <div className="gw-section-heading">
            <h2>{copy('Your details', 'آپ کی تفصیلات')}</h2>
            <span className="gw-tag">{copy('Profile', 'پروفائل')}</span>
          </div>
          <dl className="gw-profile-details">
            <div>
              <dt>
                <Icon name="user" />
                {copy('Full name', 'پورا نام')}
              </dt>
              <dd>{userName || copy('Not provided', 'فراہم نہیں کیا گیا')}</dd>
            </div>
            <div>
              <dt>
                <Icon name="mail" />
                {copy('Email', 'ای میل')}
              </dt>
              <dd>{user?.email || copy('Not connected', 'منسلک نہیں')}</dd>
            </div>
            <div>
              <dt>
                <Icon name="pin" />
                {copy('City', 'شہر')}
              </dt>
              <dd>
                <button className="gw-text-button" onClick={onChooseCity}>
                  {city?.name ||
                    copy('Choose your city', 'اپنا شہر منتخب کریں')}
                  <Icon name="chevron" size={14} />
                </button>
              </dd>
            </div>
          </dl>
          <p className="gw-inline-note">
            <Icon name="info" size={17} />
            {copy(
              'Account details come from the existing sign-in integration. Profile editing will be available when connected.',
              'اکاؤنٹ کی تفصیلات موجودہ سائن ان سے آتی ہیں۔ پروفائل کی تبدیلی کنکشن کے بعد دستیاب ہوگی۔'
            )}
          </p>
        </section>
        <section className="gw-panel gw-padded-panel">
          <h2>{copy('Your shortcuts', 'فوری رسائی')}</h2>
          <div className="gw-shortcuts">
            {[
              [
                'bookings',
                'calendar',
                copy('My booking drafts', 'میرے بکنگ ڈرافٹس'),
                copy(
                  'View and edit your plans',
                  'منصوبے دیکھیں اور تبدیل کریں'
                ),
              ],
              [
                'saved',
                'heart',
                copy('Saved services', 'محفوظ سروسز'),
                copy(
                  'Pick up where you left off',
                  'جہاں چھوڑا تھا وہیں سے شروع کریں'
                ),
              ],
              [
                'notifications',
                'bell',
                copy('Workspace activity', 'ورک اسپیس کی سرگرمی'),
                copy('Your recent local updates', 'حالیہ مقامی اپ ڈیٹس'),
              ],
            ].map(([key, icon, title, subtitle]) => (
              <button key={key} onClick={() => onNavigate(key)}>
                <span className="gw-mini-icon">
                  <Icon name={icon} />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{subtitle}</small>
                </span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="gw-account-exit">
        <p>
          {copy(
            'Your workspace data stays on this browser. Clear it in Settings on shared devices.',
            'ورک اسپیس ڈیٹا براؤزر میں رہتا ہے۔ مشترکہ ڈیوائس پر سیٹنگز سے صاف کریں۔'
          )}
        </p>
        <button
          className="gw-button gw-secondary"
          onClick={() => setSignOut(true)}
        >
          <Icon name="logout" size={17} />
          {copy(
            user ? 'Sign out' : 'Back to sign in',
            user ? 'سائن آؤٹ' : 'سائن ان پر واپس'
          )}
        </button>
      </div>
      {signOut && (
        <Modal
          title={copy(
            user ? 'Sign out of GharWork?' : 'Return to sign in?',
            user ? 'سائن آؤٹ کریں؟' : 'سائن ان پر واپس جائیں؟'
          )}
          onClose={() => !busy && setSignOut(false)}
        >
          <div className="gw-confirm-body">
            <p>
              {copy(
                'Your local drafts and preferences will remain on this device.',
                'آپ کے ڈرافٹس اور ترجیحات اس ڈیوائس پر رہیں گے۔'
              )}
            </p>
            <footer className="gw-modal-actions">
              <button
                className="gw-button gw-secondary"
                disabled={busy}
                onClick={() => setSignOut(false)}
              >
                {copy('Stay here', 'یہیں رہیں')}
              </button>
              <button
                className="gw-button gw-primary"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  try {
                    await onLogout()
                  } finally {
                    setBusy(false)
                  }
                }}
              >
                {busy ? (
                  <span className="gw-spinner" />
                ) : (
                  <Icon name="logout" size={17} />
                )}
                {copy(
                  busy ? 'Please wait...' : 'Continue',
                  busy ? 'انتظار کریں...' : 'جاری رکھیں'
                )}
              </button>
            </footer>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function Settings({ onHelp }) {
  const { data, update } = useWorkspace()
  const { theme, setTheme } = useTheme()
  const { lang, setLang } = useLang()
  const copy = useCopy()
  const { notify } = useUi()
  const [clear, setClear] = useState(false)
  return (
    <div className="gw-standard-page">
      <PageHeading
        eyebrow={copy('THE LITTLE DETAILS', 'چھوٹی چھوٹی تفصیلات')}
        title={copy('Just the way you like it.', 'بالکل آپ کی پسند کے مطابق۔')}
        description={copy(
          'Make your workspace feel at home. Preferences save automatically.',
          'اپنی ورک اسپیس اپنی مرضی سے بنائیں۔ ترجیحات خود محفوظ ہوتی ہیں۔'
        )}
      />
      <div className="gw-settings-layout">
        <section className="gw-panel gw-padded-panel">
          <div className="gw-section-heading">
            <div>
              <h2>{copy('Appearance', 'ظاہری انداز')}</h2>
              <p>
                {copy(
                  'A look for every part of your day.',
                  'دن کے ہر حصے کے لیے ایک انداز۔'
                )}
              </p>
            </div>
            <Icon name="sun" size={23} />
          </div>
          <div className="gw-theme-options">
            {['light', 'dark'].map((mode) => (
              <button
                key={mode}
                className={`gw-theme-option ${mode}${theme === mode ? ' selected' : ''}`}
                aria-pressed={theme === mode}
                onClick={() => setTheme(mode)}
              >
                <span className="gw-theme-preview">
                  <i />
                  <span>
                    <b />
                    <b />
                    <b />
                  </span>
                </span>
                <span>
                  <Icon name={mode === 'light' ? 'sun' : 'moon'} size={17} />
                  {copy(
                    mode === 'light' ? 'Light & airy' : 'After hours',
                    mode === 'light' ? 'روشن تھیم' : 'ڈارک تھیم'
                  )}
                  <i>{theme === mode && <Icon name="check" size={12} />}</i>
                </span>
              </button>
            ))}
          </div>
          <div className="gw-setting-row">
            <div>
              <strong>{copy('Compact layout', 'مختصر لے آؤٹ')}</strong>
              <p>
                {copy(
                  'A little less space between cards and sections.',
                  'کارڈز اور حصوں کے درمیان کم فاصلہ۔'
                )}
              </p>
            </div>
            <button
              className={`gw-switch${data.compact ? ' on' : ''}`}
              role="switch"
              aria-checked={data.compact}
              aria-label={copy('Compact layout', 'مختصر لے آؤٹ')}
              onClick={() => update({ compact: !data.compact })}
            >
              <span />
            </button>
          </div>
        </section>
        <section className="gw-panel gw-padded-panel">
          <div className="gw-section-heading">
            <div>
              <h2>{copy('Language', 'زبان')}</h2>
              <p>
                {copy(
                  'Feel more at home in your language.',
                  'اپنی زبان میں مزید آسانی۔'
                )}
              </p>
            </div>
            <Icon name="globe" size={23} />
          </div>
          <div className="gw-language-options">
            {[
              ['en', 'English', 'English'],
              ['ur', 'اردو', 'Urdu'],
            ].map(([key, label, subtitle]) => (
              <button
                key={key}
                className={lang === key ? 'selected' : ''}
                aria-pressed={lang === key}
                onClick={() => setLang(key)}
              >
                <span className="gw-mini-icon">
                  {key === 'en' ? 'En' : 'ا'}
                </span>
                <span>
                  <strong>{label}</strong>
                  <small>{subtitle}</small>
                </span>
                <i>{lang === key && <Icon name="check" size={13} />}</i>
              </button>
            ))}
          </div>
        </section>
        <section className="gw-panel gw-padded-panel gw-data-settings">
          <div className="gw-section-heading">
            <div>
              <h2>
                {copy('Your data, your device', 'آپ کا ڈیٹا، آپ کی ڈیوائس')}
              </h2>
              <p>
                {copy(
                  'Workspace preferences and drafts are stored in this browser, not synced to a server.',
                  'ترجیحات اور ڈرافٹس اسی براؤزر میں محفوظ ہیں، سرور پر نہیں۔'
                )}
              </p>
            </div>
            <Icon name="shield" size={23} />
          </div>
          <div className="gw-setting-row">
            <div>
              <strong>
                {copy('Clear local workspace', 'مقامی ورک اسپیس صاف کریں')}
              </strong>
              <p>
                {copy(
                  'Remove local drafts, favourites, city, activity and message drafts. This does not delete your account.',
                  'ڈرافٹس، پسندیدہ سروسز، شہر اور پیغامات ہٹائیں۔ اکاؤنٹ حذف نہیں ہوگا۔'
                )}
              </p>
            </div>
            <button
              className="gw-button gw-danger-outline"
              onClick={() => setClear(true)}
            >
              <Icon name="trash" size={16} />
              {copy('Clear data', 'ڈیٹا صاف کریں')}
            </button>
          </div>
        </section>
      </div>
      <div className="gw-support-strip">
        <span className="gw-mini-icon">
          <Icon name="help" size={22} />
        </span>
        <div>
          <h3>{copy('A question on your mind?', 'کوئی سوال ہے؟')}</h3>
          <p>
            {copy(
              'Find out how drafts, local storage and this preview work.',
              'ڈرافٹس اور مقامی اسٹوریج کے بارے میں جانیں۔'
            )}
          </p>
        </div>
        <button className="gw-button gw-secondary" onClick={onHelp}>
          {copy('Get guidance', 'رہنمائی حاصل کریں')}
          <Icon name="arrow" size={16} />
        </button>
      </div>
      {clear && (
        <Modal
          title={copy('Clear local workspace data?', 'مقامی ڈیٹا صاف کریں؟')}
          onClose={() => setClear(false)}
        >
          <div className="gw-confirm-body">
            <p>
              {copy(
                'This permanently removes the drafts and preferences for this workspace on this browser. It will not sign you out, delete your account or affect the backend.',
                'اس براؤزر کے ڈرافٹس اور ترجیحات مستقل حذف ہوں گی۔ اکاؤنٹ اور بیک اینڈ متاثر نہیں ہوں گے۔'
              )}
            </p>
            <footer className="gw-modal-actions">
              <button
                className="gw-button gw-secondary"
                onClick={() => setClear(false)}
              >
                {copy('Keep my data', 'میرا ڈیٹا رکھیں')}
              </button>
              <button
                className="gw-button gw-danger"
                onClick={() => {
                  update({
                    favorites: [],
                    drafts: [],
                    city: null,
                    readEvents: [],
                    message: '',
                    compact: false,
                  })
                  setClear(false)
                  notify(
                    copy(
                      'Local workspace cleared.',
                      'مقامی ورک اسپیس صاف ہوگئی۔'
                    )
                  )
                }}
              >
                {copy('Clear workspace', 'ورک اسپیس صاف کریں')}
              </button>
            </footer>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function Messages({ onBrowse }) {
  const { data, update } = useWorkspace()
  const copy = useCopy()
  const { notify } = useUi()
  const [busy, setBusy] = useState(false)
  return (
    <div className="gw-standard-page">
      <PageHeading
        eyebrow={copy(
          'GOOD HOMES START WITH A CONVERSATION',
          'اچھے گھر کی شروعات بات چیت سے'
        )}
        title={copy('Keep the conversation close.', 'بات چیت ایک جگہ رکھیں۔')}
        description={copy(
          'A place for the details, the questions and the little updates.',
          'تفصیلات، سوالات اور چھوٹی اپ ڈیٹس کے لیے ایک جگہ۔'
        )}
      />
      <div className="gw-messages-layout">
        <section className="gw-panel">
          <div className="gw-panel-title">
            <h2>{copy('Conversations', 'گفتگو')}</h2>
            <span className="gw-tag">0</span>
          </div>
          <EmptyState
            icon="chat"
            title={copy(
              'A quiet little corner. For now.',
              'فی الحال یہاں کوئی گفتگو نہیں۔'
            )}
            description={copy(
              'Conversations will appear when live messaging is connected. No sample chats or automated replies.',
              'لائیو میسجنگ منسلک ہونے پر گفتگو یہاں نظر آئے گی۔ کوئی فرضی پیغامات نہیں۔'
            )}
            action={copy('Explore services', 'سروسز دیکھیں')}
            onAction={onBrowse}
          />
        </section>
        <section className="gw-panel gw-padded-panel gw-message-draft">
          <span className="gw-mini-icon">
            <Icon name="mail" size={24} />
          </span>
          <span className="gw-eyebrow">
            {copy('A HEAD START', 'پہلے سے تیاری')}
          </span>
          <h2>{copy('Have something in mind?', 'کچھ کہنا چاہتے ہیں؟')}</h2>
          <p>
            {copy(
              'Get your questions ready. This is a private local draft, not a sent message.',
              'اپنے سوالات تیار رکھیں۔ یہ مقامی ڈرافٹ ہے، ارسال شدہ پیغام نہیں۔'
            )}
          </p>
          <label className="gw-field">
            {copy('Your message draft', 'آپ کے پیغام کا ڈرافٹ')}
            <textarea
              rows={7}
              maxLength={2000}
              placeholder={copy(
                'Describe the work or questions you would like to discuss...',
                'کام یا اپنے سوالات کی تفصیل لکھیں...'
              )}
              value={data.message}
              onChange={(event) => update({ message: event.target.value })}
            />
            <span className="gw-character-count">
              {data.message.length}/2000
            </span>
          </label>
          <span className="gw-local-save">
            <Icon name="bookmark" size={14} />
            {copy('Kept on this device only', 'صرف اس ڈیوائس پر محفوظ')}
          </span>
          <button
            className="gw-button gw-primary"
            disabled={!data.message.trim() || busy}
            onClick={async () => {
              setBusy(true)
              try {
                await navigator.clipboard.writeText(data.message)
                notify(
                  copy(
                    'Draft copied. It has not been sent.',
                    'ڈرافٹ کاپی ہوگیا۔ ارسال نہیں ہوا۔'
                  )
                )
              } catch {
                notify(
                  copy(
                    'Could not access the clipboard. Select and copy the text manually.',
                    'کلپ بورڈ دستیاب نہیں۔ متن منتخب کرکے کاپی کریں۔'
                  ),
                  'error'
                )
              } finally {
                setBusy(false)
              }
            }}
          >
            {busy ? (
              <span className="gw-spinner" />
            ) : (
              <Icon name="bookmark" size={17} />
            )}
            {copy('Copy draft', 'ڈرافٹ کاپی کریں')}
          </button>
        </section>
      </div>
    </div>
  )
}

export function Notifications({ onNavigate }) {
  const { data, update } = useWorkspace()
  const { lang } = useLang()
  const copy = useCopy()
  const [filter, setFilter] = useState('all')
  const unread = data.drafts.filter(
    (draft) => !data.readEvents.includes(draft.id)
  )
  const visible = filter === 'unread' ? unread : data.drafts
  return (
    <div className="gw-standard-page">
      <PageHeading
        eyebrow={copy(
          'THE LATEST IN YOUR WORKSPACE',
          'آپ کی ورک اسپیس کی سرگرمی'
        )}
        title={copy('You are in the loop.', 'ہر اپ ڈیٹ آپ کے سامنے۔')}
        description={copy(
          'Real activity from your local workspace. No made-up notifications.',
          'آپ کی مقامی ورک اسپیس کی حقیقی سرگرمی۔ کوئی فرضی نوٹیفکیشن نہیں۔'
        )}
      >
        <button
          className="gw-button gw-secondary"
          disabled={!unread.length}
          onClick={() =>
            update({ readEvents: data.drafts.map((draft) => draft.id) })
          }
        >
          <Icon name="check" size={17} />
          {copy('Mark all as read', 'سب پڑھے ہوئے نشان لگائیں')}
        </button>
      </PageHeading>
      <section className="gw-panel">
        <div className="gw-panel-toolbar">
          <div className="gw-filter-chips">
            <button
              className={filter === 'all' ? 'active' : ''}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              {copy('All activity', 'تمام سرگرمی')}
              <span>{data.drafts.length}</span>
            </button>
            <button
              className={filter === 'unread' ? 'active' : ''}
              aria-pressed={filter === 'unread'}
              onClick={() => setFilter('unread')}
            >
              {copy('Unread', 'بغیر پڑھے')}
              <span>{unread.length}</span>
            </button>
          </div>
          <span className="gw-local-save">
            <Icon name="bookmark" size={14} />
            {copy('On this device', 'اس ڈیوائس پر')}
          </span>
        </div>
        {visible.length ? (
          <div className="gw-activity-list">
            {visible.map((draft) => (
              <button
                key={draft.id}
                className={`gw-activity${data.readEvents.includes(draft.id) ? '' : ' unread'}`}
                onClick={() => {
                  update((previous) => ({
                    readEvents: [
                      ...new Set([...previous.readEvents, draft.id]),
                    ],
                  }))
                  onNavigate('bookings')
                }}
              >
                <span className="gw-mini-icon">
                  <Icon name="calendar" size={22} />
                </span>
                <span>
                  <strong>
                    {copy(
                      'A plan, saved for later.',
                      'ایک منصوبہ بعد کے لیے محفوظ۔'
                    )}
                  </strong>
                  <p>
                    {serviceName(serviceById(draft.serviceId), lang)} &middot;{' '}
                    {draft.area} &middot;{' '}
                    {copy('Local draft only', 'صرف مقامی ڈرافٹ')}
                  </p>
                  <small>
                    {new Date(
                      draft.updatedAt || draft.createdAt
                    ).toLocaleString(lang === 'ur' ? 'ur-PK' : 'en-PK', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="bell"
            title={copy(
              filter === 'unread'
                ? 'All caught up.'
                : 'Nothing to catch up on. Yet.',
              filter === 'unread'
                ? 'تمام اپ ڈیٹس پڑھ لی گئیں۔'
                : 'ابھی کوئی سرگرمی نہیں۔'
            )}
            description={copy(
              'When you save a booking draft, its activity will appear here.',
              'بکنگ ڈرافٹ محفوظ کرنے پر اس کی سرگرمی یہاں نظر آئے گی۔'
            )}
            action={copy('Back to overview', 'جائزے پر واپس')}
            onAction={() => onNavigate('home')}
          />
        )}
      </section>
    </div>
  )
}
