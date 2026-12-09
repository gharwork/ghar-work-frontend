import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { useTheme } from '@/theme.jsx'
import { categoryImage } from '@/media.js'
import ServiceIcon from './ServiceIcon.jsx'

export default function CategoryCard({ category, index = 0, onOpen }) {
  const copy = useCopy()
  const { colors } = useTheme()
  const [failed, setFailed] = useState('')
  const count = category.worker_count
  const image = colors?.appearance?.category_images?.[category.service_key] || categoryImage(category)
  const showImage = image && failed !== image
  return (
    <button type="button" onClick={onOpen} className="fx-service-card lx-rise" style={{ '--i': Math.min(index, 7) }}>
      <span className="fx-service-media" aria-hidden="true">
        {showImage ? (
          <img src={image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(image)} />
        ) : (
          <ServiceIcon category={category} size={64} strokeWidth={1.4} />
        )}
      </span>
      {showImage && (
        <span className="fx-service-badge">
          <ServiceIcon category={category} size={17} />
        </span>
      )}
      <span className="fx-service-text">
        <strong>{category.service_name}</strong>
        {count != null && (
          <small>
            {count
              ? copy(`${count} service${count === 1 ? '' : 's'}`, `${count} سروسز`)
              : copy('No services yet', 'ابھی کوئی سروس دستیاب نہیں')}
          </small>
        )}
      </span>
      <span className="fx-service-go" aria-hidden="true">
        <ArrowUpRight size={18} />
      </span>
    </button>
  )
}
