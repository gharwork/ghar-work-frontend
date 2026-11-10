import { useRef, useState } from 'react'
import * as api from './api.js'
import ProfileForm from './ProfileForm.jsx'
import { requestNavigation } from './navigation.js'
import { useUnsavedChanges } from './useUnsavedChanges.jsx'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import {
  EmptyState,
  Modal,
  PageHeading,
  PageSkeleton,
  useCopy,
  useUi,
} from './Ui.jsx'

const defaults = {
  search: '',
  role: '',
  is_active: '',
  category: '',
  is_verified: '',
}

export default function AdminPage({ user }) {
  const copy = useCopy()
  if (user?.role_key !== 'ADMIN')
    return (
      <EmptyState
        icon="lock"
        title={copy('Admin access only', 'صرف منتظم کے لیے')}
        description={copy(
          'Your account does not have access to administration.',
          'آپ کے اکاؤنٹ کو انتظامی رسائی حاصل نہیں۔'
        )}
      />
    )
  return <AdminContent user={user} />
}

function AdminContent({ user }) {
  const copy = useCopy()
  const { notify } = useUi()
  const [kind, setKind] = useState('users')
  const [draft, setDraft] = useState(defaults)
  const [filters, setFilters] = useState({})
  const [page, setPage] = useState(1)
  const [action, setAction] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)
  const pending = useRef(false)
  useUnsavedChanges(false, busy)
  const result = useRemote(
    (signal) =>
      api.adminList(kind, { ...filters, page, page_size: 10 }, signal),
    [kind, filters, page]
  )
  const categories = useRemote(api.listCategories)
  const change = (field, value) =>
    setDraft((current) => ({ ...current, [field]: value }))
  const select = (field, label, options) => (
    <label className="gw-field">
      <span>{label}</span>
      <select
        value={draft[field]}
        onChange={(event) => change(field, event.target.value)}
      >
        <option value="">{copy('All', 'سب')}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
  const chooseAction = (type, item) => {
    setError(null)
    setAction({ type, item, kind })
  }
  const execute = async () => {
    if (pending.current || !action) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      let response
      if (action.type === 'status')
        response = await api.adminStatus(action.item.id, !action.item.is_active)
      else if (action.type === 'verify')
        response = await api.adminVerify(
          action.item.id,
          !action.item.is_verified_worker
        )
      else response = await api.adminDelete(action.kind, action.item.id)
      notify(
        response.message || copy('Changes saved.', 'تبدیلیاں محفوظ ہو گئیں۔')
      )
      setAction(null)
      if (
        action.type === 'delete' &&
        result.data?.data.length === 1 &&
        page > 1
      )
        setPage(page - 1)
      else result.retry()
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  const rows = result.data?.data || []
  const pagination = result.data?.pagination
  const actionTitle =
    action?.type === 'delete'
      ? copy('Delete this profile?', 'یہ پروفائل حذف کریں؟')
      : action?.type === 'verify'
        ? action.item.is_verified_worker
          ? copy('Remove worker verification?', 'ورکر کی تصدیق ہٹائیں؟')
          : copy('Verify this worker?', 'اس ورکر کی تصدیق کریں؟')
        : action?.item.is_active
          ? copy('Deactivate this account?', 'یہ اکاؤنٹ غیر فعال کریں؟')
          : copy('Activate this account?', 'یہ اکاؤنٹ فعال کریں؟')
  return (
    <>
      <PageHeading
        eyebrow={copy('ADMINISTRATION', 'انتظامیہ')}
        title={copy('Account management', 'اکاؤنٹس کا انتظام')}
        description={copy(
          'Manage users and profile verification with live backend records.',
          'صارفین اور پروفائل کی تصدیق کا انتظام براہ راست بیک اینڈ ریکارڈ سے کریں۔'
        )}
      />
      <div className="gw-api-stack">
        <nav
          className="gw-api-tabs"
          aria-label={copy('Admin sections', 'انتظامی حصے')}
        >
          {[
            ['users', copy('Users', 'صارفین')],
            ['workers', copy('Workers', 'ورکرز')],
            ['customers', copy('Customers', 'کسٹمرز')],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`gw-button ${kind === key ? 'gw-primary' : 'gw-secondary'}`}
              aria-current={kind === key ? 'page' : undefined}
              onClick={() => {
                setKind(key)
                setPage(1)
                setDraft(defaults)
                setFilters({})
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <form
          className="gw-panel gw-padded-panel gw-api-form"
          onSubmit={(event) => {
            event.preventDefault()
            setPage(1)
            setFilters(
              kind === 'users'
                ? {
                    search: draft.search.trim(),
                    role: draft.role,
                    is_active: draft.is_active,
                  }
                : kind === 'workers'
                  ? {
                      category: draft.category,
                      is_verified: draft.is_verified,
                    }
                  : {}
            )
          }}
        >
          <div className="gw-admin-filters">
            {kind === 'users' ? (
              <>
                <Field
                  label={copy('Search users', 'صارف تلاش کریں')}
                  value={draft.search}
                  onChange={(event) => change('search', event.target.value)}
                  placeholder="Name, email or phone"
                />
                {select('role', copy('Role', 'کردار'), [
                  ['CUSTOMER', 'Customer'],
                  ['WORKER', 'Worker'],
                  ['ADMIN', 'Admin'],
                ])}
                {select('is_active', copy('Account status', 'اکاؤنٹ کی حالت'), [
                  ['true', copy('Active', 'فعال')],
                  ['false', copy('Inactive', 'غیر فعال')],
                ])}
              </>
            ) : (
              <>
                {kind === 'workers' && (
                  <>
                    {select(
                      'category',
                      copy('Service category', 'سروس'),
                      (categories.data || []).map((category) => [
                        category.service_key,
                        category.service_name,
                      ])
                    )}
                    {select(
                      'is_verified',
                      copy('Worker verification', 'ورکر کی تصدیق'),
                      [
                        ['true', copy('Verified', 'تصدیق شدہ')],
                        ['false', copy('Not verified', 'غیر تصدیق شدہ')],
                      ]
                    )}
                  </>
                )}
              </>
            )}
          </div>
          {kind === 'workers' && (
            <ErrorNotice error={categories.error} onRetry={categories.retry} />
          )}
          <div className="gw-api-actions">
            <button type="submit" className="gw-button gw-primary">
              {copy('Apply filters', 'فلٹر لگائیں')}
            </button>
            <button
              type="button"
              className="gw-button gw-secondary"
              onClick={() => {
                setDraft(defaults)
                setFilters({})
                setPage(1)
              }}
            >
              {copy('Reset', 'ری سیٹ')}
            </button>
          </div>
        </form>
        {result.loading ? (
          <PageSkeleton />
        ) : result.error ? (
          <ErrorNotice error={result.error} onRetry={result.retry} />
        ) : (
          <>
            <section className="gw-panel">
              <div className="gw-panel-toolbar">
                <h2>
                  {copy('Results', 'نتائج')}{' '}
                  <span className="gw-api-muted">
                    ({pagination?.count ?? rows.length})
                  </span>
                </h2>
                <button
                  className="gw-button gw-secondary"
                  onClick={result.retry}
                >
                  {copy('Refresh', 'تازہ کریں')}
                </button>
              </div>
              {!rows.length ? (
                <EmptyState
                  title={copy('No matching records', 'کوئی ریکارڈ نہیں ملا')}
                  description={copy(
                    'Try changing the filters.',
                    'فلٹر تبدیل کرکے دیکھیں۔'
                  )}
                />
              ) : (
                <div
                  className="gw-admin-table-wrap"
                  tabIndex={0}
                  role="region"
                  aria-label={copy('Account records', 'اکاؤنٹ ریکارڈ')}
                >
                  <table className="gw-admin-table">
                    <thead>
                      <tr>
                        <th>{copy('Name / ID', 'نام / آئی ڈی')}</th>
                        <th>
                          {kind === 'users'
                            ? copy('Contact', 'رابطہ')
                            : copy('Location / services', 'مقام / سروسز')}
                        </th>
                        <th>{copy('Status', 'حالت')}</th>
                        <th>{copy('Actions', 'اقدامات')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>
                              {[item.first_name, item.last_name]
                                .filter(Boolean)
                                .join(' ') ||
                                copy('Name not provided', 'نام درج نہیں')}
                            </strong>
                            <small>
                              #{item.id}{' '}
                              {kind === 'users'
                                ? item.role_display_name ||
                                  item.role_key ||
                                  copy('No role', 'کردار نہیں')
                                : ''}
                            </small>
                          </td>
                          <td>
                            {kind === 'users' ? (
                              <>
                                {item.email || '-'}
                                <small>
                                  <bdi>{item.phone || '-'}</bdi>
                                </small>
                              </>
                            ) : (
                              <>
                                {item.formatted_address || [item.address_line, item.city].filter(Boolean).join(', ') || '-'}
                                <small>
                                  {item.categories
                                    ?.map((category) => category.service_name)
                                    .join(', ')}
                                </small>
                              </>
                            )}
                          </td>
                          <td>
                            <span className="gw-api-badge">
                              {kind === 'users'
                                ? item.is_active
                                  ? copy('Active', 'فعال')
                                  : copy('Inactive', 'غیر فعال')
                                : kind === 'workers'
                                  ? item.is_verified_worker
                                    ? copy('Verified', 'تصدیق شدہ')
                                    : copy('Not verified', 'غیر تصدیق شدہ')
                                  : copy('Profile saved', 'پروفائل محفوظ')}
                            </span>
                          </td>
                          <td>
                            <div className="gw-api-actions">
                              {kind === 'users' ? (
                                <button
                                  className="gw-button gw-secondary"
                                  disabled={
                                    item.id === user.id && item.is_active
                                  }
                                  title={
                                    item.id === user.id
                                      ? 'You cannot deactivate your own account.'
                                      : undefined
                                  }
                                  onClick={() => chooseAction('status', item)}
                                >
                                  {item.is_active
                                    ? copy('Deactivate', 'غیر فعال کریں')
                                    : copy('Activate', 'فعال کریں')}
                                </button>
                              ) : (
                                <>
                                  <button className="gw-button gw-secondary" onClick={() => setEditing({ item, kind })}>{copy('View / edit', 'دیکھیں / تبدیل کریں')}</button>
                                  {kind === 'workers' && (
                                    <>
                                      <a
                                        className="gw-button gw-secondary"
                                        href={`#worker/${item.id}`}
                                      >
                                        {copy('View', 'دیکھیں')}
                                      </a>
                                      <button
                                        className="gw-button gw-secondary"
                                        onClick={() =>
                                          chooseAction('verify', item)
                                        }
                                      >
                                        {item.is_verified_worker
                                          ? copy('Unverify', 'تصدیق ہٹائیں')
                                          : copy('Verify', 'تصدیق کریں')}
                                      </button>
                                    </>
                                  )}
                                  <button
                                    className="gw-button gw-danger-outline"
                                    onClick={() => chooseAction('delete', item)}
                                  >
                                    {copy('Delete profile', 'پروفائل حذف کریں')}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <div className="gw-api-pagination">
              <button
                className="gw-button gw-secondary"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                {copy('Previous', 'پچھلا')}
              </button>
              <span>
                {copy(
                  `Page ${page} of ${Math.max(1, pagination?.total_pages ?? 1)}`,
                  `صفحہ ${page} از ${Math.max(1, pagination?.total_pages ?? 1)}`
                )}
              </span>
              <button
                className="gw-button gw-secondary"
                disabled={!pagination?.next}
                onClick={() => setPage((current) => current + 1)}
              >
                {copy('Next', 'اگلا')}
              </button>
            </div>
          </>
        )}
      </div>
      {editing && <Modal wide title={copy('Edit profile', 'پروفائل تبدیل کریں')} onClose={() => requestNavigation(() => setEditing(null))}><div className="gw-padded-panel"><ProfileForm user={{ ...editing.item, role_key: editing.kind === 'workers' ? 'WORKER' : 'CUSTOMER' }} profile={editing.item} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); result.retry(); notify(copy('Profile updated.', 'پروفائل تبدیل ہو گیا۔')) }} /></div></Modal>}
      {action && (
        <Modal
          title={actionTitle}
          onClose={() => {
            if (!busy) setAction(null)
          }}
        >
          <div className="gw-padded-panel gw-api-stack">
            <p>
              {[action.item.first_name, action.item.last_name]
                .filter(Boolean)
                .join(' ') || `#${action.item.id}`}
            </p>
            <p>
              {action.type === 'delete'
                ? copy(
                    'Only the profile is deleted. The user account is kept. This cannot be undone.',
                    'صرف پروفائل حذف ہوگا۔ صارف کا اکاؤنٹ برقرار رہے گا۔ یہ واپس نہیں ہو سکتا۔'
                  )
                : action.type === 'status' && action.item.is_active
                  ? copy(
                      'This user will be locked out immediately until their account is reactivated.',
                      'یہ صارف اکاؤنٹ دوبارہ فعال ہونے تک فوراً لاک ہو جائے گا۔'
                    )
                  : copy(
                      'This updates the live account record. Please confirm.',
                      'یہ اصل ریکارڈ میں تبدیلی کرے گا۔ تصدیق کریں۔'
                    )}
            </p>
            <ErrorNotice error={error} />
            <div className="gw-api-actions">
              <button
                className="gw-button gw-secondary"
                disabled={busy}
                onClick={() => setAction(null)}
              >
                {copy('Cancel', 'منسوخ کریں')}
              </button>
              <PendingButton
                className={`gw-button ${action.type === 'delete' ? 'gw-danger' : 'gw-primary'}`}
                busy={busy}
                onClick={execute}
              >
                {copy('Confirm change', 'تبدیلی کی تصدیق کریں')}
              </PendingButton>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
