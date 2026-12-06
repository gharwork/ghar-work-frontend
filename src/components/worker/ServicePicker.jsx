import { useState } from 'react'
import { Check, Search } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import ServiceIcon from '@/components/market/ServiceIcon.jsx'

const SEARCH_FROM = 9

export default function ServicePicker({ categories, selected, onChange }) {
  const copy = useCopy()
  const [query, setQuery] = useState('')
  const needle = query.toLowerCase().trim()
  const shown = categories.filter((category) =>
    `${category.service_name} ${category.service_key}`.toLowerCase().includes(needle)
  )
  const toggle = (id, checked) => onChange(checked ? [...selected, id] : selected.filter((item) => item !== id))
  return (
    <>
      <div className="fx-pick-bar">
        <span className="fx-pick-count" data-active={selected.length ? '' : undefined}>
          {copy(`${selected.length} selected`, `${selected.length} منتخب`)}
        </span>
        {categories.length >= SEARCH_FROM && (
          <label className="fx-pick-search">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              aria-label={copy('Search services', 'سروس تلاش کریں')}
              placeholder={copy('Find a service', 'سروس تلاش کریں')}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
      </div>
      <div className="gw-worker-category-grid fx-pick-grid">
        {shown.map((category) => {
          const checked = selected.includes(category.id)
          return (
            <label key={category.id} className={checked ? 'selected' : ''}>
              <input
                type="checkbox"
                name="category_ids"
                value={category.id}
                checked={checked}
                onChange={(event) => toggle(category.id, event.target.checked)}
              />
              <span className="fx-pick-icon">
                <ServiceIcon category={category} size={20} />
              </span>
              <span className="fx-pick-name">{category.service_name}</span>
              <span className="fx-pick-tick" aria-hidden="true">
                <Check size={13} strokeWidth={3} />
              </span>
            </label>
          )
        })}
      </div>
      {Boolean(categories.length) && !shown.length && (
        <p>{copy('No matching services. Try another search.', 'کوئی سروس نہیں ملی۔ دوسری تلاش کریں۔')}</p>
      )}
    </>
  )
}
