import { useState } from 'react'
import { listCategories } from './api.js'
import { PROPOSALS_ENABLED } from './config.js'
import { ErrorNotice, Field, useRemote } from './ApiUi.jsx'
import {
  EmptyState,
  Modal,
  PageHeading,
  PageSkeleton,
  Photo,
  useCopy,
} from './Ui.jsx'
import Icon from './Icons.jsx'
import { ProfileMetrics } from './JobsUi.jsx'

function artwork(key) {
  if (/plumb|water|pipe/i.test(key)) return '/home-plumbing.webp'
  if (/clean|care/i.test(key)) return '/home-cleaning.webp'
  return '/home-repair.webp'
}

export default function DashboardScreen({ user, profile, onAccount, onPost }) {
  const copy = useCopy()
  const categories = useRemote(listCategories)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const visible = (categories.data || []).filter((category) =>
    `${category.service_name} ${category.service_key}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  )
  const name = profile?.first_name || user?.first_name
  return (
    <>
      <PageHeading
        eyebrow={copy('A LITTLE HELP. A BETTER HOME.', 'تھوڑی مدد، بہتر گھر۔')}
        title={
          name
            ? copy(`Welcome home, ${name}.`, `خوش آمدید، ${name}۔`)
            : copy('A little easier, every day.', 'ہر روز، تھوڑی زیادہ آسانی۔')
        }
        description={PROPOSALS_ENABLED
          ? copy(
              'Find the right service, post a job and compare worker proposals.',
              'مناسب سروس تلاش کریں، کام درج کریں اور ورکر کی تجاویز دیکھیں۔'
            )
          : copy(
              'Find the right service and post a job for nearby workers.',
              'مناسب سروس تلاش کریں اور قریبی ورکرز کے لیے کام درج کریں۔'
            )}
      />
      <section className="gw-hero gw-api-hero">
        <Photo
          src="/home-interior.webp"
          className="gw-hero-photo"
          alt={copy('A bright and welcoming home', 'روشن اور خوشگوار گھر')}
          eager
        />
        <div className="gw-hero-wash" />
        <div className="gw-hero-copy">
          <span className="gw-hero-eyebrow">
            <i />
            {copy('YOUR HOME. YOUR WAY.', 'آپ کا گھر، آپ کی مرضی۔')}
          </span>
          <h2>
            {copy('Less on your list.', 'فہرست میں کم کام۔')}
            <br />
            <em>{copy('More life at home.', 'گھر میں زیادہ سکون۔')}</em>
          </h2>
          <p>
            {PROPOSALS_ENABLED
              ? copy(
                  'Tell us what needs doing. Choose a worker from their proposals.',
                  'اپنا کام بتائیں اور تجاویز سے ورکر منتخب کریں۔'
                )
              : copy(
                  'Tell us what needs doing and nearby workers will see it.',
                  'اپنا کام بتائیں، قریبی ورکرز اسے دیکھ سکیں گے۔'
                )}
          </p>
          <button className="gw-button gw-primary" onClick={onPost}>
            {copy(
              user?.role_key === 'CUSTOMER' ? 'Post a job' : user?.role_key === 'ADMIN' ? 'View all jobs' : 'Get started',
              user?.role_key === 'CUSTOMER' ? 'کام درج کریں' : 'شروع کریں'
            )}
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </section>
      {profile && <ProfileMetrics profile={profile} />}
      <section className="gw-service-section">
        <div className="gw-api-section-head">
          <div>
            <span className="gw-eyebrow">
              {copy('EXPLORE GHARWORK', 'گھر ورک دیکھیں')}
            </span>
            <h2>{copy('Service categories', 'سروسز کی اقسام')}</h2>
          </div>
          <span className="gw-api-badge">
            {copy('Develop API', 'ڈیولپ اے پی آئی')}
          </span>
        </div>
        <Field
          label={copy('Search categories', 'سروس تلاش کریں')}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy(
            'Try plumber or electrician',
            'پلمبر یا الیکٹریشن تلاش کریں'
          )}
        />
        {categories.loading ? (
          <PageSkeleton />
        ) : categories.error ? (
          <ErrorNotice error={categories.error} onRetry={categories.retry} />
        ) : !visible.length ? (
          <EmptyState
            title={copy('No categories found', 'کوئی سروس نہیں ملی')}
            description={
              query
                ? copy('Try another search.', 'دوسری تلاش کریں۔')
                : copy(
                    'Categories have not been added yet.',
                    'ابھی سروسز شامل نہیں ہوئیں۔'
                  )
            }
            action={
              query
                ? copy('Clear search', 'تلاش صاف کریں')
                : copy('Refresh', 'تازہ کریں')
            }
            onAction={query ? () => setQuery('') : categories.retry}
          />
        ) : (
          <div className="gw-service-grid gw-api-categories">
            {visible.map((category) => (
              <button
                key={category.id}
                className="gw-service-card"
                onClick={() => setSelected(category)}
              >
                <Photo
                  src={artwork(category.service_key)}
                  className="gw-service-photo"
                  alt=""
                />
                <div className="gw-service-card-body">
                  <span className="gw-eyebrow">
                    {copy('HOME SERVICES', 'گھریلو سروسز')}
                  </span>
                  <h3>{category.service_name}</h3>
                  <p>
                    {copy('Explore this category', 'یہ سروس دیکھیں')}{' '}
                    <Icon name="arrow" size={15} />
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
        <p className="gw-api-muted">
          {PROPOSALS_ENABLED
            ? copy(
                'Choose a service to post your job and receive proposals from workers.',
                'کام درج کرنے اور ورکر کی تجاویز کے لیے سروس منتخب کریں۔'
              )
            : copy(
                'Choose a service to post your job for nearby workers.',
                'قریبی ورکرز کے لیے کام درج کرنے کو سروس منتخب کریں۔'
              )}
        </p>
      </section>
      {selected && (
        <Modal title={selected.service_name} onClose={() => setSelected(null)}>
          <div className="gw-padded-panel gw-api-stack">
            <Photo
              src={artwork(selected.service_key)}
              className="gw-category-cover"
              alt=""
            />
            <p>
              {PROPOSALS_ENABLED
                ? copy(
                    'Describe your project and budget, then compare proposals in this category.',
                    'اپنا کام اور بجٹ بتائیں، پھر اس سروس کی تجاویز دیکھیں۔'
                  )
                : copy(
                    'Describe your project and budget for workers in this category.',
                    'اس سروس کے ورکرز کے لیے اپنا کام اور بجٹ بتائیں۔'
                  )}
            </p>
            <button className="gw-button gw-primary" onClick={() => { setSelected(null); onPost(selected.id) }}>{copy('Post a job in this category', 'اس سروس میں کام درج کریں')}</button>
            <button
              className="gw-button gw-secondary"
              onClick={() => setSelected(null)}
            >
              {copy('Back to categories', 'سروسز پر واپس جائیں')}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
