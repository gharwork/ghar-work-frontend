import { useEffect, useState } from 'react'

const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function spotlight(event) {
  const bounds = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - bounds.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - bounds.top}px`)
}

export function CountUp({ value, duration = 900 }) {
  const target = Number(value)
  const numeric = Number.isFinite(target) && value !== '' && value != null
  const [shown, setShown] = useState(numeric && !prefersReducedMotion() ? 0 : target)
  useEffect(() => {
    if (!numeric) return undefined
    if (prefersReducedMotion()) {
      setShown(target)
      return undefined
    }
    let frame
    const started = performance.now()
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration)
      setShown(Math.round(target * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [numeric, target, duration])
  return numeric ? shown : value
}

export function Words({ text }) {
  return String(text)
    .split(' ')
    .map((word, index) => (
      <span key={`${word}-${index}`} className="lx-word" style={{ '--w': index }}>
        {word}
        {' '}
      </span>
    ))
}

export function Marquee({ items }) {
  const loop = [...items, ...items]
  return (
    <div className="lx-marquee-mask" aria-hidden="true">
      <ul className="lx-marquee gap-10 py-1">
        {loop.map((item, index) => (
          <li key={index} className="flex items-center gap-3 text-sm font-semibold whitespace-nowrap text-muted-foreground">
            <span className="size-1.5 rounded-full bg-gold" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
