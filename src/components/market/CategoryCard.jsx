import { ArrowUpRight } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import Cover from '@/components/luxe/Cover.jsx'
import { categoryIcon, categoryImage } from '@/media.js'

export default function CategoryCard({ category, onOpen }) {
  const copy = useCopy()
  const count = category.worker_count
  const image = categoryImage(category)
  return (
    <button type="button" onClick={onOpen} className="gw-service-link">
      {image ? <Cover src={image} icon={categoryIcon(category)} className="gw-service-thumb" /> :
        <span className="gw-service-thumb" aria-hidden="true">{category.service_name.slice(0, 1).toUpperCase()}</span>}
      <span className="gw-service-label"><strong>{category.service_name}</strong>
        <small>{count ? copy(`${count} professional${count === 1 ? '' : 's'}`, `${count} ماہرین`)
          : copy('No professionals yet', 'ابھی کوئی ماہر دستیاب نہیں')}</small>
      </span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </button>
  )
}
