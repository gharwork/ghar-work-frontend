import { useState } from 'react'
import Icon from '@/Icons.jsx'
import { cn } from '@/lib/utils'

export default function Cover({ src, alt = '', icon = 'home', className, eager = false, children }) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  return (
    <div className={cn('lx-zoom relative overflow-hidden bg-secondary', className)}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="lx-grain absolute inset-0 grid place-items-center text-primary" aria-hidden="true">
          <Icon name={icon} size={34} />
        </div>
      )}
      {children}
    </div>
  )
}
