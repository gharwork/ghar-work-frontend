import { useRef, useState } from 'react'
import * as api from './api.js'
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
              onChange={(event) => setPhone(event.target.value)}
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
  const name = [
    profile?.first_name ?? user.first_name,
    profile?.last_name ?? user.last_name,
  ]
    .filter(Boolean)
    .join(' ')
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
    <>
      <PageHeading
        eyebrow={copy('YOUR ACCOUNT', 'آپ کا اکاؤنٹ')}
        title={copy('Make yourself at home.', 'اپنی جگہ پر خوش آمدید۔')}
        description={copy(
          'Account details and your saved profile, directly from GharWork.',
          'اکاؤنٹ اور محفوظ پروفائل کی تفصیلات براہ راست گھر ورک سے۔'
        )}
      />
      <div className="gw-api-stack">
        <section className="gw-panel gw-padded-panel">
          <div className="gw-api-actions">
            <span className="gw-avatar">
              {(name || 'GW').slice(0, 2).toUpperCase()}
            </span>
            <div>
              <h2>{name || copy('Your account', 'آپ کا اکاؤنٹ')}</h2>
              <p className="gw-api-muted">
                {user.role_display_name || user.role_key}
              </p>
            </div>
          </div>
          <dl className="gw-profile-details">
            <div>
              <dt>{copy('Email', 'ای میل')}</dt>
              <dd>{user.email || copy('Not linked', 'لنک نہیں')}</dd>
            </div>
            <div>
              <dt>{copy('Phone', 'فون')}</dt>
              <dd>
                <bdi>{user.phone || copy('Not linked', 'لنک نہیں')}</bdi>
              </dd>
            </div>
            <div>
              <dt>{copy('Account verification', 'اکاؤنٹ کی تصدیق')}</dt>
              <dd>
                {user.is_verified
                  ? copy('Verified', 'تصدیق شدہ')
                  : copy('Not verified', 'غیر تصدیق شدہ')}
              </dd>
            </div>
          </dl>
          <button
            className="gw-button gw-secondary"
            onClick={() => setLinking(true)}
          >
            {copy(
              user.phone ? 'Link a different phone' : 'Link phone number',
              user.phone ? 'دوسرا فون لنک کریں' : 'فون نمبر لنک کریں'
            )}
          </button>
        </section>
        {profile && (
          <section className="gw-panel gw-padded-panel">
            <div className="gw-api-section-head">
              <h2>{copy('Profile details', 'پروفائل کی تفصیلات')}</h2>
              {!editing && (
                <div className="gw-api-actions">
                  <PendingButton
                    busy={busy === 'reload'}
                    disabled={!!busy}
                    className="gw-button gw-secondary"
                    onClick={() => run('reload')}
                  >
                    {copy('Refresh', 'تازہ کریں')}
                  </PendingButton>
                  <button
                    className="gw-button gw-primary"
                    disabled={!!busy}
                    onClick={() => {
                      setEditing(true)
                      setError(null)
                    }}
                  >
                    {copy('Edit profile', 'پروفائل تبدیل کریں')}
                  </button>
                </div>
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
              <>
                <dl className="gw-profile-details">
                  <div>
                    <dt>{copy('Address', 'پتہ')}</dt>
                    <dd>{profile.formatted_address || [profile.address_line, profile.city].filter(Boolean).join(', ') || copy('Not provided', 'درج نہیں')}</dd>
                  </div>
                  {user.role_key === 'WORKER' && (
                    <>
                      <div>
                        <dt>{copy('Experience', 'تجربہ')}</dt>
                        <dd>
                          {profile.years_experience} {copy('years', 'سال')}
                        </dd>
                      </div>
                      <div>
                        <dt>{copy('Starting price', 'ابتدائی قیمت')}</dt>
                        <dd>
                          {profile.starting_price == null
                            ? copy('Not provided', 'درج نہیں')
                            : `PKR ${profile.starting_price}`}
                        </dd>
                      </div>
                      <div>
                        <dt>{copy('Worker verification', 'ورکر کی تصدیق')}</dt>
                        <dd>
                          {profile.is_verified_worker
                            ? copy('Verified worker', 'تصدیق شدہ ورکر')
                            : copy('Not yet verified', 'ابھی تصدیق نہیں ہوئی')}
                        </dd>
                      </div>
                      <div>
                        <dt>{copy('Categories', 'سروسز')}</dt>
                        <dd>
                          {profile.categories
                            ?.map((category) => category.service_name)
                            .join(', ') || '-'}
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
                {profile.bio && <p className="gw-profile-bio">{profile.bio}</p>}
                {user.role_key === 'WORKER' && (
                  <a
                    className="gw-button gw-secondary"
                    href={`#worker/${profile.id}`}
                  >
                    {copy('View public profile', 'عوامی پروفائل دیکھیں')}
                  </a>
                )}
              </>
            )}
            {!confirm && <ErrorNotice error={error} />}
          </section>
        )}
        {profile && !editing && (
          <section className="gw-panel gw-padded-panel">
            <h2>{copy('Delete profile', 'پروفائل حذف کریں')}</h2>
            <p className="gw-api-muted">
              {copy(
                'This deletes your profile, not your account. Your permanent role stays the same.',
                'صرف پروفائل حذف ہوگا، اکاؤنٹ اور مستقل کردار برقرار رہیں گے۔'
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
              {copy('Delete my profile', 'میرا پروفائل حذف کریں')}
            </button>
          </section>
        )}
      </div>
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
    </>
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
  return (
    <>
      <PageHeading
        eyebrow={copy('WORKER PROFILE', 'ورکر پروفائل')}
        title={
          [profile.first_name, profile.last_name].filter(Boolean).join(' ') ||
          copy('Worker', 'ورکر')
        }
        description={copy('Professional worker profile', 'پیشہ ورانہ ورکر پروفائل')}
      />
      <section className="gw-panel gw-padded-panel gw-api-stack">
        <span className="gw-api-badge">
          {profile.is_verified_worker
            ? copy('Verified worker', 'تصدیق شدہ ورکر')
            : copy('Not yet verified', 'ابھی تصدیق نہیں ہوئی')}
        </span>
        {profile.bio && <p className="gw-profile-bio">{profile.bio}</p>}
        <dl className="gw-profile-details">
          <div>
            <dt>{copy('Experience', 'تجربہ')}</dt>
            <dd>
              {profile.years_experience} {copy('years', 'سال')}
            </dd>
          </div>
          <div>
            <dt>{copy('Starting price', 'ابتدائی قیمت')}</dt>
            <dd>
              {profile.starting_price == null
                ? copy('Not provided', 'درج نہیں')
                : `PKR ${profile.starting_price}`}
            </dd>
          </div>
          <div>
            <dt>{copy('Services', 'سروسز')}</dt>
            <dd>
              {profile.categories
                ?.map((category) => category.service_name)
                .join(', ') || '-'}
            </dd>
          </div>
        </dl>
        <p className="gw-api-muted">
          {copy(
            'Post a job and compare proposals to choose your worker.',
            'کام درج کریں اور تجاویز سے ورکر منتخب کریں۔'
          )}
        </p>
        <button className="gw-button gw-secondary" onClick={onBack}>
          {copy('Back to overview', 'جائزے پر واپس جائیں')}
        </button>
      </section>
    </>
  )
}
