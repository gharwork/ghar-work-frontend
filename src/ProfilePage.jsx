import { useRef, useState } from 'react'
import * as api from './api.js'
import { PROPOSALS_ENABLED } from './config.js'
import ProfileForm from './ProfileForm.jsx'
import { OtpForm } from './OtpScreen.jsx'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import {
  EmptyState,
  Modal,
  PageHeading,
  PageSkeleton,
  useCopy,
  useUi,
} from './Ui.jsx'
import { useUnsavedChanges } from './useUnsavedChanges.jsx'
import Icon from './Icons.jsx'

function PhoneLink({ onUser, onClose }) {
  const copy = useCopy()
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  useUnsavedChanges(false, busy)
  const send = async (event) => {
    event.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      setSent(await api.requestPhone(phone.trim(), true))
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <Modal
      title={copy('Link your phone number', 'فون نمبر لنک کریں')}
      onClose={() => {
        if (!busy) onClose()
      }}
    >
      <div className="gw-padded-panel">
        {sent ? (
          <OtpForm
            phoneNumber={phone}
            expiresIn={sent.expires_in}
            onBusyChange={setBusy}
            onResend={() => api.requestPhone(phone.trim(), true)}
            onVerify={async (code) => {
              setBusy(true)
              try {
                const account = await api.linkPhone(phone.trim(), code)
                onUser(account)
                onClose()
              } finally {
                setBusy(false)
              }
            }}
          />
        ) : (
          <form className="gw-api-form" onSubmit={send}>
            <p>
              {copy(
                'Verify a number to link it to this account. Your current sign-in stays active.',
                'نمبر کی تصدیق کرکے اسے اس اکاؤنٹ سے لنک کریں۔'
              )}
            </p>
            <Field
              label={copy('Phone number', 'فون نمبر')}
              type="tel"
              autoComplete="tel"
              required
              maxLength={20}
              value={phone}
              dir="ltr"
              onChange={(event) => setPhone(api.normalizePhone(event.target.value))}
              placeholder="03001234567"
              disabled={busy}
              error={error?.fields?.phone}
            />
            <ErrorNotice error={error} />
            <PendingButton
              type="submit"
              className="gw-button gw-primary"
              busy={busy}
            >
              {copy('Send verification code', 'تصدیقی کوڈ بھیجیں')}
            </PendingButton>
          </form>
        )}
      </div>
    </Modal>
  )
}

function initialsOf(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const letters =
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : (parts[0] || 'GW').slice(0, 2)
  return letters.toUpperCase()
}
const monthYear = (value) =>
  value && !Number.isNaN(Date.parse(value))
    ? new Intl.DateTimeFormat('en-PK', { month: 'long', year: 'numeric' }).format(
        new Date(value)
      )
    : null
const price = (value) =>
  value == null || value === ''
    ? null
    : `PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Number(value))}`

function DetailRow({ icon, label, value, muted, children }) {
  return (
    <div className="gw-profile-row">
      <span className="gw-profile-row-icon" aria-hidden="true">
        <Icon name={icon} size={17} />
      </span>
      <div className="gw-profile-row-body">
        <span className="gw-profile-row-label">{label}</span>
        {children || (
          <span className={`gw-profile-row-value${muted ? ' muted' : ''}`}>
            {value}
          </span>
        )}
      </div>
    </div>
  )
}

function StatTile({ icon, label, value, hint }) {
  return (
    <div className="gw-profile-stat">
      <span className="gw-profile-stat-icon" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <strong>{value ?? '-'}</strong>
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </div>
  )
}

function ServiceChips({ categories, empty }) {
  if (!categories?.length)
    return <span className="gw-profile-row-value muted">{empty}</span>
  return (
    <div className="gw-profile-services">
      {categories.map((category) => (
        <span key={category.id ?? category.service_key}>
          {category.service_name}
        </span>
      ))}
    </div>
  )
}

export default function ProfilePage({
  user,
  profile,
  onProfile,
  onUser,
  onDeleted,
  onSignIn,
  focusPhone = false,
}) {
  const copy = useCopy()
  const { notify } = useUi()
  const [editing, setEditing] = useState(false)
  const [linking, setLinking] = useState(() => focusPhone && !!user)
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState(null)
  const pending = useRef(false)
  useUnsavedChanges(false, !!busy)
  if (!user)
    return (
      <EmptyState
        icon="user"
        title={copy('Your account, in one place', 'آپ کا اکاؤنٹ ایک جگہ')}
        description={copy(
          'Sign in to create and manage your GharWork profile.',
          'اپنا پروفائل بنانے اور تبدیل کرنے کے لیے سائن ان کریں۔'
        )}
        action={copy('Sign in', 'سائن ان کریں')}
        onAction={onSignIn}
      />
    )
  const worker = user.role_key === 'WORKER'
  const name = [
    profile?.first_name ?? user.first_name,
    profile?.last_name ?? user.last_name,
  ]
    .filter(Boolean)
    .join(' ')
  const address =
    profile?.formatted_address ||
    [profile?.address_line, profile?.city].filter(Boolean).join(', ')
  const verified = worker ? !!profile?.is_verified_worker : !!user.is_verified
  const since = monthYear(profile?.created_at)
  const notLinked = copy('Not linked', 'لنک نہیں')
  const notProvided = copy('Not provided', 'درج نہیں')
  const run = async (action) => {
    if (pending.current) return
    pending.current = true
    setBusy(action)
    setError(null)
    try {
      if (action === 'delete') {
        await api.deleteProfile(user.role_key, profile.id)
        onDeleted()
      } else {
        const fresh = await api.getProfile(user.role_key, profile.id)
        onProfile(fresh)
        notify(copy('Profile is up to date.', 'پروفائل تازہ ہے۔'))
      }
    } catch (failure) {
      if (api.isMissingProfile(failure)) onDeleted()
      else setError(failure)
    } finally {
      pending.current = false
      setBusy('')
    }
  }
  return (
    <div className="gw-profile">
      <PageHeading
        eyebrow={copy('YOUR ACCOUNT', 'آپ کا اکاؤنٹ')}
        title={copy('My profile', 'میرا پروفائل')}
        description={copy(
          'How you appear on GharWork, and the details we use to reach you.',
          'آپ گھر ورک پر کیسے نظر آتے ہیں اور ہم آپ سے کیسے رابطہ کرتے ہیں۔'
        )}
      />

      <section
        className={`gw-panel gw-profile-hero${worker ? ' is-worker' : ''}`}
      >
        <div className="gw-profile-hero-band" aria-hidden="true">
          <span />
          <span />
        </div>
        <div className="gw-profile-hero-body">
          <div className="gw-profile-identity">
            <span className="gw-profile-avatar" aria-hidden="true">
              {initialsOf(name)}
              {verified && (
                <i className="gw-profile-avatar-check">
                  <Icon name="check" size={11} />
                </i>
              )}
            </span>
            <div className="gw-profile-identity-text">
              <h2>{name || copy('Your account', 'آپ کا اکاؤنٹ')}</h2>
              <div className="gw-profile-chips">
                <span className="gw-profile-chip role">
                  <Icon name={worker ? 'tool' : 'home'} size={13} />
                  {user.role_display_name || user.role_key}
                </span>
                <span
                  className={`gw-profile-chip ${verified ? 'ok' : 'pending'}`}
                >
                  <Icon name={verified ? 'shield' : 'clock'} size={13} />
                  {worker
                    ? verified
                      ? copy('Verified worker', 'تصدیق شدہ ورکر')
                      : copy('Verification pending', 'تصدیق زیر التوا')
                    : verified
                      ? copy('Verified account', 'تصدیق شدہ اکاؤنٹ')
                      : copy('Not verified', 'غیر تصدیق شدہ')}
                </span>
                {since && (
                  <span className="gw-profile-chip">
                    <Icon name="calendar" size={13} />
                    {copy(`Member since ${since}`, `رکن از ${since}`)}
                  </span>
                )}
              </div>
              <ul className="gw-profile-contact">
                <li className={user.email ? '' : 'muted'}>
                  <Icon name="mail" size={15} />
                  <span>{user.email || notLinked}</span>
                </li>
                <li className={user.phone ? '' : 'muted'}>
                  <Icon name="chat" size={15} />
                  <bdi>{user.phone || notLinked}</bdi>
                </li>
                {address && (
                  <li>
                    <Icon name="pin" size={15} />
                    <span>{address}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
          <div className="gw-profile-hero-actions">
            {profile && !editing && (
              <button
                className="gw-button gw-primary"
                disabled={!!busy}
                onClick={() => {
                  setEditing(true)
                  setError(null)
                }}
              >
                <Icon name="settings" size={16} />
                {copy('Edit profile', 'پروفائل تبدیل کریں')}
              </button>
            )}
            <button
              className="gw-button gw-secondary"
              onClick={() => setLinking(true)}
            >
              <Icon name="plus" size={16} />
              {copy(
                user.phone ? 'Change phone' : 'Link phone',
                user.phone ? 'فون تبدیل کریں' : 'فون لنک کریں'
              )}
            </button>
            {worker && profile && (
              <a className="gw-button gw-secondary" href={`#worker/${profile.id}`}>
                <Icon name="globe" size={16} />
                {copy('Public view', 'عوامی پروفائل')}
              </a>
            )}
          </div>
        </div>
      </section>

      {profile && (
        <div className="gw-profile-stats">
          {worker ? (
            <>
              <StatTile
                icon="check"
                label={copy('Jobs completed', 'مکمل کام')}
                value={profile.jobs_completed}
              />
              <StatTile
                icon="close"
                label={copy('Jobs cancelled', 'منسوخ کام')}
                value={profile.jobs_cancelled}
              />
              <StatTile
                icon="clock"
                label={copy('Experience', 'تجربہ')}
                value={profile.years_experience ?? '-'}
                hint={copy('years', 'سال')}
              />
              <StatTile
                icon="bolt"
                label={copy('Starting price', 'ابتدائی قیمت')}
                value={price(profile.starting_price) || '-'}
              />
            </>
          ) : (
            <>
              <StatTile
                icon="plus"
                label={copy('Jobs posted', 'درج کام')}
                value={profile.jobs_posted}
              />
              <StatTile
                icon="check"
                label={copy('Jobs completed', 'مکمل کام')}
                value={profile.jobs_completed}
              />
              <StatTile
                icon="close"
                label={copy('Jobs cancelled', 'منسوخ کام')}
                value={profile.jobs_cancelled}
              />
            </>
          )}
        </div>
      )}

      {profile && (
        <div className={`gw-profile-grid${editing ? ' is-editing' : ''}`}>
          <section className="gw-panel gw-padded-panel gw-profile-card">
            <div className="gw-api-section-head">
              <div>
                <span className="gw-eyebrow">{copy('PROFILE', 'پروفائل')}</span>
                <h2>
                  {editing
                    ? copy('Edit your details', 'تفصیلات تبدیل کریں')
                    : worker
                      ? copy('Professional details', 'پیشہ ورانہ تفصیلات')
                      : copy('Your details', 'آپ کی تفصیلات')}
                </h2>
              </div>
              {!editing && (
                <PendingButton
                  busy={busy === 'reload'}
                  disabled={!!busy}
                  className="gw-button gw-secondary gw-profile-refresh"
                  onClick={() => run('reload')}
                >
                  {copy('Refresh', 'تازہ کریں')}
                </PendingButton>
              )}
            </div>
            {editing ? (
              <ProfileForm
                key={profile.updated_at || profile.id}
                user={user}
                profile={profile}
                onCancel={() => setEditing(false)}
                onMissing={onDeleted}
                onSaved={(saved) => {
                  onProfile(saved)
                  setEditing(false)
                  notify(copy('Profile saved.', 'پروفائل محفوظ ہو گیا۔'))
                }}
              />
            ) : (
              <div className="gw-profile-rows">
                <DetailRow
                  icon="user"
                  label={copy('Full name', 'پورا نام')}
                  value={name || notProvided}
                  muted={!name}
                />
                <DetailRow
                  icon="pin"
                  label={copy('Address', 'پتہ')}
                  value={address || notProvided}
                  muted={!address}
                />
                {worker && (
                  <>
                    <DetailRow
                      icon="clock"
                      label={copy('Experience', 'تجربہ')}
                      value={`${profile.years_experience ?? 0} ${copy('years', 'سال')}`}
                    />
                    <DetailRow
                      icon="bolt"
                      label={copy('Starting price', 'ابتدائی قیمت')}
                      value={price(profile.starting_price) || notProvided}
                      muted={profile.starting_price == null}
                    />
                    {profile.cnic_number && (
                      <DetailRow icon="shield" label={copy('CNIC', 'شناختی کارڈ')}>
                        <bdi className="gw-profile-row-value">
                          {profile.cnic_number}
                        </bdi>
                      </DetailRow>
                    )}
                    <DetailRow
                      icon="grid"
                      label={copy('Services offered', 'پیش کردہ سروسز')}
                    >
                      <ServiceChips
                        categories={profile.categories}
                        empty={notProvided}
                      />
                    </DetailRow>
                    <DetailRow icon="info" label={copy('About', 'تعارف')}>
                      {profile.bio ? (
                        <p className="gw-profile-bio">{profile.bio}</p>
                      ) : (
                        <span className="gw-profile-row-value muted">
                          {copy(
                            'Add a short introduction so customers know what to expect.',
                            'مختصر تعارف شامل کریں تاکہ کسٹمر کو اندازہ ہو۔'
                          )}
                        </span>
                      )}
                    </DetailRow>
                  </>
                )}
              </div>
            )}
            {!confirm && <ErrorNotice error={error} />}
          </section>

          {!editing && (
            <aside className="gw-profile-side">
              <section className="gw-panel gw-padded-panel gw-profile-card">
                <span className="gw-eyebrow">{copy('ACCOUNT', 'اکاؤنٹ')}</span>
                <h2>{copy('Sign-in & contact', 'سائن ان اور رابطہ')}</h2>
                <div className="gw-profile-rows compact">
                  <DetailRow
                    icon="mail"
                    label={copy('Email', 'ای میل')}
                    value={user.email || notLinked}
                    muted={!user.email}
                  />
                  <DetailRow icon="chat" label={copy('Phone', 'فون')}>
                    <bdi
                      className={`gw-profile-row-value${user.phone ? '' : ' muted'}`}
                    >
                      {user.phone || notLinked}
                    </bdi>
                  </DetailRow>
                  <DetailRow
                    icon="shield"
                    label={copy('Account verification', 'اکاؤنٹ کی تصدیق')}
                    value={
                      user.is_verified
                        ? copy('Verified', 'تصدیق شدہ')
                        : copy('Not verified', 'غیر تصدیق شدہ')
                    }
                  />
                  <DetailRow
                    icon={worker ? 'tool' : 'home'}
                    label={copy('Account role', 'اکاؤنٹ کا کردار')}
                    value={`${user.role_display_name || user.role_key} · ${copy('permanent', 'مستقل')}`}
                  />
                </div>
                <button
                  className="gw-button gw-secondary gw-button-full"
                  onClick={() => setLinking(true)}
                >
                  {copy(
                    user.phone ? 'Link a different phone' : 'Link phone number',
                    user.phone ? 'دوسرا فون لنک کریں' : 'فون نمبر لنک کریں'
                  )}
                </button>
              </section>

              <section className="gw-panel gw-padded-panel gw-profile-card gw-profile-danger">
                <span className="gw-eyebrow">{copy('DANGER ZONE', 'احتیاط')}</span>
                <h2>{copy('Delete profile', 'پروفائل حذف کریں')}</h2>
                <p className="gw-api-muted">
                  {copy(
                    'Removes your profile details only. Your account and permanent role stay.',
                    'صرف پروفائل کی تفصیلات حذف ہوں گی۔ اکاؤنٹ اور مستقل کردار برقرار رہیں گے۔'
                  )}
                </p>
                <button
                  className="gw-button gw-danger-outline"
                  disabled={!!busy}
                  onClick={() => {
                    setError(null)
                    setConfirm(true)
                  }}
                >
                  <Icon name="trash" size={16} />
                  {copy('Delete my profile', 'میرا پروفائل حذف کریں')}
                </button>
              </section>
            </aside>
          )}
        </div>
      )}

      {linking && (
        <PhoneLink
          onUser={(account) => {
            onUser(account)
            notify(copy('Phone number linked.', 'فون نمبر لنک ہو گیا۔'))
          }}
          onClose={() => setLinking(false)}
        />
      )}
      {confirm && (
        <Modal
          title={copy('Delete your profile?', 'اپنا پروفائل حذف کریں؟')}
          onClose={() => {
            if (!busy) setConfirm(false)
          }}
        >
          <div className="gw-padded-panel gw-api-stack">
            <p>
              {copy(
                'This cannot be undone. Your user account is kept, and you will need to complete your profile again.',
                'یہ واپس نہیں ہو سکتا۔ اکاؤنٹ برقرار رہے گا اور پروفائل دوبارہ مکمل کرنا ہوگا۔'
              )}
            </p>
            <ErrorNotice error={error} />
            <div className="gw-api-actions">
              <button
                className="gw-button gw-secondary"
                disabled={!!busy}
                onClick={() => setConfirm(false)}
              >
                {copy('Cancel', 'منسوخ کریں')}
              </button>
              <PendingButton
                className="gw-button gw-danger"
                busy={busy === 'delete'}
                onClick={() => run('delete')}
              >
                {copy('Yes, delete profile', 'ہاں، پروفائل حذف کریں')}
              </PendingButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function PublicWorker({ id, onBack }) {
  const copy = useCopy()
  const result = useRemote(
    (signal) => api.getPublicWorker(id, signal),
    [id]
  )
  if (result.loading) return <PageSkeleton />
  if (result.error)
    return (
      <>
        <ErrorNotice error={result.error} onRetry={result.retry} />
        <button className="gw-button gw-secondary" onClick={onBack}>
          {copy('Back to overview', 'جائزے پر واپس جائیں')}
        </button>
      </>
    )
  const profile = result.data
  const name =
    [profile.first_name, profile.last_name].filter(Boolean).join(' ') ||
    copy('Worker', 'ورکر')
  const verified = !!profile.is_verified_worker
  return (
    <div className="gw-profile">
      <PageHeading
        eyebrow={copy('WORKER PROFILE', 'ورکر پروفائل')}
        title={name}
        description={copy(
          'Professional worker profile',
          'پیشہ ورانہ ورکر پروفائل'
        )}
      >
        <button className="gw-button gw-secondary" onClick={onBack}>
          {copy('Back to overview', 'جائزے پر واپس جائیں')}
        </button>
      </PageHeading>
      <section className="gw-panel gw-profile-hero is-worker">
        <div className="gw-profile-hero-band" aria-hidden="true">
          <span />
          <span />
        </div>
        <div className="gw-profile-hero-body">
          <div className="gw-profile-identity">
            <span className="gw-profile-avatar" aria-hidden="true">
              {initialsOf(name)}
              {verified && (
                <i className="gw-profile-avatar-check">
                  <Icon name="check" size={11} />
                </i>
              )}
            </span>
            <div className="gw-profile-identity-text">
              <h2>{name}</h2>
              <div className="gw-profile-chips">
                <span className={`gw-profile-chip ${verified ? 'ok' : 'pending'}`}>
                  <Icon name={verified ? 'shield' : 'clock'} size={13} />
                  {verified
                    ? copy('Verified worker', 'تصدیق شدہ ورکر')
                    : copy('Not yet verified', 'ابھی تصدیق نہیں ہوئی')}
                </span>
                {profile.formatted_address && (
                  <span className="gw-profile-chip">
                    <Icon name="pin" size={13} />
                    {profile.formatted_address}
                  </span>
                )}
              </div>
              {profile.bio && <p className="gw-profile-bio">{profile.bio}</p>}
            </div>
          </div>
        </div>
      </section>
      <div className="gw-profile-stats">
        <StatTile
          icon="check"
          label={copy('Jobs completed', 'مکمل کام')}
          value={profile.jobs_completed}
        />
        <StatTile
          icon="clock"
          label={copy('Experience', 'تجربہ')}
          value={profile.years_experience ?? '-'}
          hint={copy('years', 'سال')}
        />
        <StatTile
          icon="bolt"
          label={copy('Starting price', 'ابتدائی قیمت')}
          value={price(profile.starting_price) || '-'}
        />
      </div>
      <section className="gw-panel gw-padded-panel gw-profile-card">
        <span className="gw-eyebrow">{copy('SERVICES', 'سروسز')}</span>
        <h2>{copy('What they offer', 'یہ کیا پیش کرتے ہیں')}</h2>
        <div className="gw-profile-rows compact">
          <DetailRow icon="grid" label={copy('Services', 'سروسز')}>
            <ServiceChips categories={profile.categories} empty="-" />
          </DetailRow>
        </div>
        <p className="gw-api-muted">
          {PROPOSALS_ENABLED
            ? copy(
                'Post a job and compare proposals to choose your worker.',
                'کام درج کریں اور تجاویز سے ورکر منتخب کریں۔'
              )
            : copy(
                'Post a job so nearby workers can find you.',
                'کام درج کریں تاکہ قریبی ورکرز آپ تک پہنچ سکیں۔'
              )}
        </p>
      </section>
    </div>
  )
}
