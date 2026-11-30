import { ArrowUpRight } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import Cover from '@/components/luxe/Cover.jsx'
import { useTheme } from '@/theme.jsx'
import { categoryIcon, categoryImage } from '@/media.js'

export default function CategoryCard({ category, index = 0, onOpen }) {
  const copy = useCopy()
  const count = category.worker_count
  const { colors } = useTheme()
  const image = colors?.appearance?.category_images?.[category.service_key] || categoryImage(category)
  const Card = onOpen ? 'button' : 'div'
  return (
    <Card type={onOpen ? 'button' : undefined} onClick={onOpen} className="gw-service-link lx-rise" style={{ '--i': Math.min(index, 5) }}>
      {image ? <Cover key={image} src={image} icon={categoryIcon(category)} className="gw-service-thumb" /> :
        <span className="gw-service-thumb" aria-hidden="true">{category.service_name.slice(0, 1).toUpperCase()}</span>}
      <span className="gw-service-label"><strong>{category.service_name}</strong>
        {count != null && <small>{count ? copy(`${count} professional${count === 1 ? '' : 's'}`, `${count} ماہرین`)
          : copy('No professionals yet', 'ابھی کوئی ماہر دستیاب نہیں')}</small>}
      </span>
      {onOpen && <ArrowUpRight size={16} aria-hidden="true" />}
    </Card>
  )
}
