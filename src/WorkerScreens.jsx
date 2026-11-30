import { useEffect, useRef, useState } from 'react'
import { getProfile, isMissingProfile } from './api.js'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import { Modal, PageHeading, useCopy, useUi } from './Ui.jsx'
import Icon from './Icons.jsx'
import WorkerProfileForm from './WorkerProfileForm.jsx'
import { publicProfileUrl, workerChecklist } from './workerProfile.js'
import { ProfileMetrics } from './JobsUi.jsx'

function VerificationBadge({ verified, declined }) {
  const copy = useCopy()
  return (
    <span className={`gw-worker-status${verified ? ' is-verified' : ''}`}>
      <Icon name={verified ? 'shield' : 'info'} size={16} />
      {verified
        ? copy('Verified worker', 'تصدیق شدہ ورکر')
        : declined ? copy('Declined', 'مسترد') : copy('Pending admin review', 'ایڈمن کے جائزے کا انتظار')}
    </span>
  )
}

export function ProfileShare({ id, onClose }) {
  const copy = useCopy()
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const [busy, setBusy] = useState(false)
  const field = useRef(null)
  const url = publicProfileUrl(id)
  const copyLink = async () => {
    setBusy(true)
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setManual(false)
    } catch {
      setManual(true)
      field.current?.querySelector('input')?.select()
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title={copy('Share your profile', 'اپنا پروفائل شیئر کریں')}
      onClose={onClose}
    >
      <div className="gw-padded-panel gw-api-stack">
        <p>
          {copy(
            'Anyone with this link can view your public worker profile. Share it only where you choose.',
            'اس لنک سے کوئی بھی آپ کا عوامی ورکر پروفائل دیکھ سکتا ہے۔ اپنی مرضی سے شیئر کریں۔'
          )}
        </p>
        <div ref={field}>
          <Field
            label={copy('Public profile link', 'عوامی پروفائل کا لنک')}
            value={url}
            readOnly
            onFocus={(event) => event.target.select()}
          />
        </div>
        <PendingButton
          className="gw-button gw-primary"
          busy={busy}
          onClick={copyLink}
        >
          {copied
            ? copy('Link copied', 'لنک کاپی ہو گیا')
            : copy('Copy profile link', 'پروفائل کا لنک کاپی کریں')}
        </PendingButton>
        {(copied || manual) && (
          <p role="status" className="gw-api-muted">
            {manual
              ? copy(
                  'Automatic copy is unavailable. Select and copy the link above.',
                  'خودکار کاپی دستیاب نہیں۔ لنک منتخب کرکے کاپی کریں۔'
                )
              : copy(
                  'The link is ready to paste.',
                  'لنک پیسٹ کرنے کے لیے تیار ہے۔'
                )}
          </p>
        )}
        <p className="gw-worker-note">
          <Icon name="info" size={17} />
          {copy(
            'Only verified profiles are publicly visible. Your identity number is not displayed on the public profile screen.',
            'صرف تصدیق شدہ پروفائل عوامی طور پر دستیاب ہیں۔ شناختی کارڈ عوامی اسکرین پر نہیں دکھایا جاتا۔'
          )}
        </p>
      </div>
    </Modal>
  )
}

export function WorkerHome({ user, profile, onNavigate }) {
  const copy = useCopy()
  const [sharing, setSharing] = useState(false)
  const checklist = workerChecklist(user, profile)
  const completed = checklist.filter((item) => item.done).length
  const checklistLabels = {
    identity: copy('Personal details', 'ذاتی تفصیلات'),
    services: copy('Service categories', 'سروسز'),
    location: copy('Working location', 'کام کا مقام'),
    bio: copy('Professional bio', 'پیشہ ورانہ تعارف'),
    price: copy('Starting price', 'ابتدائی قیمت'),
    phone: copy('Linked phone number', 'لنک شدہ فون نمبر'),
  }
  const fullName = [profile.first_name, profile.last_name]
    .filter(Boolean)
    .join(' ')
  const price =
    profile.starting_price == null || profile.starting_price === ''
      ? null
      : new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 }).format(
          Number(profile.starting_price)
        )
  return (
    <>
      <PageHeading
        eyebrow={copy('WORKER WORKSPACE', 'ورکر کی ورک اسپیس')}
        title={copy(
          `Welcome back, ${profile.first_name || 'worker'}.`,
          `خوش آمدید، ${profile.first_name || 'ورکر'}۔`
        )}
        description={copy(
          'Your skills, services and professional profile. All in one place.',
          'آپ کی مہارت، سروسز اور پیشہ ورانہ پروفائل ایک ہی جگہ۔'
        )}
      />
      <section className="gw-worker-hero gw-panel">
        <div className="gw-worker-hero-copy">
          <span className="gw-eyebrow">
            {copy('BUILT AROUND YOUR SKILLS', 'آپ کی مہارت کے لیے')}
          </span>
          <h2>
            {copy('Good work starts with', 'اچھے کام کی ابتدا')}
            <br />
            <em>{copy('a great introduction.', 'بہترین تعارف سے۔')}</em>
          </h2>
          <p>
            {copy(
              'Keep your services and details up to date so your profile reflects the work you do.',
              'اپنی سروسز اور تفصیلات تازہ رکھیں تاکہ پروفائل آپ کے کام کی درست نمائندگی کرے۔'
            )}
          </p>
          <div className="gw-api-actions">
            <button
              className="gw-button gw-primary"
              onClick={() => onNavigate('jobs')}
            >
              {copy('Find nearby jobs', 'قریبی کام تلاش کریں')}
              <Icon name="arrow" size={17} />
            </button>
            <button
              className="gw-button gw-secondary"
              onClick={() => onNavigate(`worker/${profile.id}`)}
            >
              {copy('Preview profile', 'پروفائل کا جائزہ')}
            </button>
          </div>
        </div>
        <div className="gw-worker-profile-card">
          <span className="gw-worker-review-avatar">
            {fullName.slice(0, 1).toUpperCase() || 'W'}
          </span>
          <h3>
            {fullName || copy('Your worker profile', 'آپ کا ورکر پروفائل')}
          </h3>
          <p>
            <Icon name="pin" size={15} />
            {profile.formatted_address}
          </p>
          <VerificationBadge verified={profile.is_verified_worker} declined={profile.verification_declined} />
          <div className="gw-worker-tags">
            {profile.categories?.map((category) => (
              <span key={category.id}>{category.service_name}</span>
            ))}
          </div>
          <button
            className="gw-button gw-secondary"
            onClick={() => setSharing(true)}
          >
            {copy('Share profile', 'پروفائل شیئر کریں')}
            <Icon name="arrow" size={15} />
          </button>
        </div>
      </section>
      <ProfileMetrics profile={profile} worker />
      <dl className="gw-worker-stats">
        <div className="gw-panel">
          <Icon name="tool" />
          <dt>{copy('Services selected', 'منتخب سروسز')}</dt>
          <dd>{profile.categories?.length || 0}</dd>
        </div>
        <div className="gw-panel">
          <Icon name="clock" />
          <dt>{copy('Experience', 'تجربہ')}</dt>
          <dd>
            {profile.years_experience ?? 0}
            <small>{copy('years', 'سال')}</small>
          </dd>
        </div>
        <div className="gw-panel">
          <Icon name="bookmark" />
          <dt>{copy('Starting price', 'ابتدائی قیمت')}</dt>
          <dd>
            {price == null ? (
              <small>{copy('Not set', 'درج نہیں')}</small>
            ) : (
              <>
                <small>PKR</small>
                {price}
              </>
            )}
          </dd>
        </div>
      </dl>
      <div className="gw-worker-columns">
        <section className="gw-panel gw-padded-panel">
          <div className="gw-api-section-head">
            <div>
              <span className="gw-eyebrow">
                {copy('MAKE IT YOURS', 'اسے اپنا بنائیں')}
              </span>
              <h2>
                {copy('Your profile checklist', 'آپ کے پروفائل کی چیک لسٹ')}
              </h2>
            </div>
            <span className="gw-worker-progress-count">
              {completed}
              <small> / {checklist.length}</small>
            </span>
          </div>
          <p className="gw-api-muted">
            {copy(
              'Your required details are saved. Optional details add more context; they do not change verification.',
              'ضروری تفصیلات محفوظ ہیں۔ اختیاری تفصیلات مزید تعارف دیتی ہیں، تصدیق کو تبدیل نہیں کرتیں۔'
            )}
          </p>
          <div
            className="gw-worker-progress"
            role="progressbar"
            aria-label={copy('Profile checklist', 'پروفائل چیک لسٹ')}
            aria-valuemin={0}
            aria-valuemax={checklist.length}
            aria-valuenow={completed}
          >
            <span
              style={{ width: `${(completed / checklist.length) * 100}%` }}
            />
          </div>
          <ul className="gw-worker-checklist">
            {checklist.map((item) => (
              <li key={item.key}>
                <button onClick={() => onNavigate(item.destination)}>
                  <span
                    className={`gw-worker-check${item.done ? ' is-done' : ''}`}
                  >
                    <Icon name={item.done ? 'check' : 'plus'} size={16} />
                  </span>
                  <span>
                    <strong>{checklistLabels[item.key]}</strong>
                    <small>
                      {item.done
                        ? copy('Added', 'درج ہے')
                        : copy('Not added', 'درج نہیں')}
                      {item.optional ? copy(' · Optional', ' · اختیاری') : ''}
                    </small>
                  </span>
                  <Icon name="chevron" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
        <div className="gw-api-stack">
          <section className="gw-panel gw-padded-panel gw-worker-verification-summary">
            <Icon name="shield" size={28} />
            <h2>{copy('Know your status', 'اپنی تصدیق کی کیفیت جانیں')}</h2>
            <VerificationBadge verified={profile.is_verified_worker} declined={profile.verification_declined} />
            <p className="gw-api-muted">
              {profile.is_verified_worker
                ? copy(
                    'Your worker profile is marked as verified by an administrator.',
                    'منتظم نے آپ کے ورکر پروفائل کو تصدیق شدہ قرار دیا ہے۔'
                  )
                : copy(
                    'Your profile is saved, but worker verification has not been granted. It is managed by an administrator.',
                    'پروفائل محفوظ ہے مگر ورکر کی تصدیق نہیں ہوئی۔ تصدیق منتظم کرتا ہے۔'
                  )}
            </p>
            <button
              className="gw-button gw-secondary"
              onClick={() => onNavigate('verification')}
            >
              {copy('View verification', 'تصدیق دیکھیں')}
              <Icon name="arrow" size={16} />
            </button>
          </section>
          <section className="gw-panel gw-padded-panel gw-api-stack">
            <h2>{copy('Account & contact', 'اکاؤنٹ اور رابطہ')}</h2>
            <p className="gw-api-muted">
              {copy(
                'Edit your personal details or securely link a phone number using a verification code.',
                'ذاتی معلومات تبدیل کریں یا تصدیقی کوڈ سے فون نمبر محفوظ طریقے سے لنک کریں۔'
              )}
            </p>
            <button
              className="gw-button gw-secondary"
              onClick={() => onNavigate('contact')}
            >
              {copy(
                user.phone ? 'Manage contact details' : 'Link phone number',
                user.phone ? 'رابطے کی تفصیلات منظم کریں' : 'فون نمبر لنک کریں'
              )}
              <Icon name="arrow" size={16} />
            </button>
          </section>
        </div>
      </div>
      <div className="gw-worker-note">
        <Icon name="info" />
        <p>
          {copy(
            'This release supports your worker profile, services, pricing and phone linking. Jobs, bookings, earnings, chat and availability are not connected yet.',
            'اس ریلیز میں ورکر پروفائل، سروسز، قیمت اور فون لنک کرنا دستیاب ہے۔ کام، بکنگ، آمدنی، چیٹ اور دستیابی ابھی منسلک نہیں۔'
          )}
        </p>
      </div>
      {sharing && (
        <ProfileShare id={profile.id} onClose={() => setSharing(false)} />
      )}
    </>
  )
}

export function WorkerServices({
  user,
  profile,
  onProfile,
  onNavigate,
  onMissing,
}) {
  const copy = useCopy()
  const { notify } = useUi()
  const [revision, setRevision] = useState(0)
  return (
    <>
      <PageHeading
        eyebrow={copy('YOUR EXPERTISE', 'آپ کی مہارت')}
        title={copy(
          'Services that speak for you.',
          'آپ کی پہچان، آپ کی سروسز۔'
        )}
        description={copy(
          'Choose the work you offer, introduce your experience and set a starting price.',
          'اپنے کام کی سروسز منتخب کریں، تجربہ بتائیں اور ابتدائی قیمت درج کریں۔'
        )}
      />
      <section className="gw-panel gw-padded-panel gw-worker-editor">
        <WorkerProfileForm
          key={`${profile.id}:${revision}`}
          user={user}
          profile={profile}
          mode="services"
          onMissing={onMissing}
          onCancel={() => onNavigate('home')}
          onSaved={(saved) => {
            onProfile(saved)
            setRevision((current) => current + 1)
            notify(copy('Services saved.', 'سروسز محفوظ ہو گئیں۔'))
          }}
        />
      </section>
    </>
  )
}

export function WorkerVerification({
  user,
  profile,
  onProfile,
  onMissing,
  onNavigate,
}) {
  const copy = useCopy()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [checked, setChecked] = useState(false)
  const pending = useRef(false)
  const request = useRef(null)
  useEffect(() => () => request.current?.abort(), [])
  const refresh = async () => {
    if (pending.current) return
    pending.current = true
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError(null)
    setChecked(false)
    try {
      const saved = await getProfile('WORKER', profile.id, controller.signal)
      if (controller.signal.aborted) return
      onProfile(saved)
      setChecked(true)
    } catch (failure) {
      if (controller.signal.aborted) return
      if (isMissingProfile(failure)) onMissing()
      else setError(failure)
    } finally {
      pending.current = false
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return (
    <>
      <PageHeading
        eyebrow={copy('TRUST & IDENTITY', 'اعتماد اور شناخت')}
        title={copy('Your verification status.', 'آپ کی تصدیق کی کیفیت۔')}
        description={copy(
          'Account verification and worker verification are separate. Here is what is saved on your account.',
          'اکاؤنٹ اور ورکر کی تصدیق الگ ہیں۔ یہاں آپ کے اکاؤنٹ کی محفوظ کیفیت ہے۔'
        )}
      />
      <section className="gw-panel gw-padded-panel gw-worker-verification-card">
        <div className="gw-worker-verification-icon">
          <Icon name="shield" size={38} />
        </div>
        <div className="gw-api-stack">
          <VerificationBadge verified={profile.is_verified_worker} declined={profile.verification_declined} />
          <h2>
            {profile.is_verified_worker
              ? copy(
                  'Your worker status is verified.',
                  'آپ کا ورکر اسٹیٹس تصدیق شدہ ہے۔'
                )
              : copy(
                  'Your profile is saved. Verification is separate.',
                  'پروفائل محفوظ ہے۔ تصدیق الگ ہے۔'
                )}
          </h2>
          <p>
            {profile.is_verified_worker
              ? copy(
                  'An administrator has marked this worker profile as verified. You can refresh to check for changes.',
                  'منتظم نے اس ورکر پروفائل کی تصدیق کر دی ہے۔ تبدیلی دیکھنے کے لیے تازہ کریں۔'
                )
              : copy(
                  'Only a GharWork administrator can verify or unverify a worker. Saving or editing your profile does not submit a verification request.',
                  'صرف گھر ورک کا منتظم ورکر کی تصدیق یا اسے ختم کر سکتا ہے۔ پروفائل محفوظ یا تبدیل کرنا تصدیق کی درخواست نہیں بھیجتا۔'
                )}
          </p>
          <div className="gw-api-actions">
            <PendingButton
              className="gw-button gw-primary"
              busy={busy}
              onClick={refresh}
            >
              {copy('Refresh status', 'کیفیت تازہ کریں')}
            </PendingButton>
            <button
              className="gw-button gw-secondary"
              onClick={() => onNavigate('account')}
            >
              {copy('Review my details', 'اپنی تفصیلات دیکھیں')}
            </button>
          </div>
          {checked && (
            <p className="gw-worker-success" role="status">
              {copy(
                'Latest verification status loaded.',
                'تازہ تصدیقی کیفیت لوڈ ہو گئی۔'
              )}
            </p>
          )}
          <ErrorNotice error={error} onRetry={busy ? undefined : refresh} />
        </div>
      </section>
      <div className="gw-worker-columns">
        <section className="gw-panel gw-padded-panel">
          <h2>{copy('Account verification', 'اکاؤنٹ کی تصدیق')}</h2>
          <dl className="gw-profile-details">
            <div>
              <dt>{copy('Account status', 'اکاؤنٹ کی کیفیت')}</dt>
              <dd>
                {user.is_verified
                  ? copy('Verified account', 'تصدیق شدہ اکاؤنٹ')
                  : copy('Not verified', 'غیر تصدیق شدہ')}
              </dd>
            </div>
            <div>
              <dt>{copy('Phone linked', 'فون لنک ہے')}</dt>
              <dd>{user.phone ? copy('Yes', 'ہاں') : copy('No', 'نہیں')}</dd>
            </div>
          </dl>
          <p className="gw-api-muted">
            {copy(
              'A verified account or phone number does not grant the verified worker badge.',
              'تصدیق شدہ اکاؤنٹ یا فون نمبر سے ورکر کی تصدیق کا بیج نہیں ملتا۔'
            )}
          </p>
          <button
            className="gw-button gw-secondary"
            onClick={() => onNavigate('contact')}
          >
            {copy('Manage contact details', 'رابطے کی تفصیلات منظم کریں')}
          </button>
        </section>
        <section className="gw-panel gw-padded-panel gw-api-stack">
          <h2>{copy('What can I do here?', 'یہاں کیا کیا جا سکتا ہے؟')}</h2>
          <p>
            {copy(
              'Keep your identity, services and location accurate. Use Refresh status to read the latest saved worker status.',
              'شناخت، سروسز اور مقام درست رکھیں۔ تازہ محفوظ ورکر اسٹیٹس دیکھنے کے لیے کیفیت تازہ کریں۔'
            )}
          </p>
          <div className="gw-worker-note">
            <Icon name="info" size={18} />
            <p>
              {copy(
                'Document uploads, verification applications, review queues and approval timelines are not available in this release.',
                'اس ریلیز میں دستاویزات اپ لوڈ کرنا، تصدیق کی درخواست، جائزے کی قطار اور منظوری کا وقت دستیاب نہیں۔'
              )}
            </p>
          </div>
        </section>
      </div>
    </>
  )
}
