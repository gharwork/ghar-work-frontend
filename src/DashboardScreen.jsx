import { useState } from 'react'
import { listCategories } from './api.js'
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

function artwork(key) {
  if (/plumb|water|pipe/i.test(key)) return '/home-plumbing.webp'
  if (/clean|care/i.test(key)) return '/home-cleaning.webp'
  return '/home-repair.webp'
}

export default function DashboardScreen({ user, profile, onAccount }) {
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
        description={copy(
          'Explore GharWork service categories and manage your profile.',
          'گھر ورک کی سروسز دیکھیں اور اپنا پروفائل بنائیں۔'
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
            {copy(
              'Start with a profile that feels like you.',
              'اپنی پہچان سے میل کھاتا پروفائل بنائیں۔'
            )}
          </p>
          <button className="gw-button gw-primary" onClick={onAccount}>
            {copy(
              user ? 'View my account' : 'Create your profile',
              user ? 'میرا اکاؤنٹ دیکھیں' : 'اپنا پروفائل بنائیں'
            )}
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </section>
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
          {copy(
            'Categories come from the backend. Provider search, bookings, chat and payments are not available in this release.',
            'سروسز بیک اینڈ سے آتی ہیں۔ ورکر تلاش، بکنگ، چیٹ اور ادائیگیاں اس ریلیز میں دستیاب نہیں۔'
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
              {copy(
                'This is an available service category. Worker listings and booking requests are not yet supported by the backend.',
                'یہ سروس دستیاب اقسام میں شامل ہے۔ ورکر فہرست اور بکنگ ابھی بیک اینڈ میں دستیاب نہیں۔'
              )}
            </p>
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
