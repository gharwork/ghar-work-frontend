import { Fragment, useEffect, useRef, useState } from 'react'

const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function spotlight(event) {
  const bounds = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - bounds.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - bounds.top}px`)
  if (event.pointerType !== 'mouse') return
  const tiltX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -5
  const tiltY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 5
  event.currentTarget.style.setProperty('--rx', `${tiltX.toFixed(2)}deg`)
  event.currentTarget.style.setProperty('--ry', `${tiltY.toFixed(2)}deg`)
}

export function CountUp({ value, duration = 900 }) {
  const target = Number(value)
  const numeric = Number.isFinite(target) && value !== '' && value != null
  const [shown, setShown] = useState(numeric && !prefersReducedMotion() ? 0 : target)
  const node = useRef(null)
  useEffect(() => {
    if (!numeric) return undefined
    if (prefersReducedMotion()) {
      setShown(target)
      return undefined
    }
    let frame = 0
    const run = () => {
      const started = performance.now()
      const tick = (now) => {
        const progress = Math.min(1, (now - started) / duration)
        setShown(Math.round(target * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    const views = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      views.disconnect()
      run()
    })
    views.observe(node.current)
    return () => {
      views.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [numeric, target, duration])
  return <span ref={node}>{numeric ? shown : value}</span>
}

export function Words({ text, start = 0 }) {
  return (
    <span dir="auto">
      {String(text)
        .split(' ')
        .map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span className="lx-word" style={{ '--w': start + index }}>
              {word}
            </span>{' '}
          </Fragment>
        ))}
    </span>
  )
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
