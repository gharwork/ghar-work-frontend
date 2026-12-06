import { useEffect, useRef } from 'react'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function useScrollVelocity(root) {
  useEffect(() => {
    const element = root.current
    if (!element || reducedMotion()) return undefined
    const scroller = element.closest('.gw-content') || window
    const position = () => (scroller === window ? scrollY : scroller.scrollTop)
    const rows = [...element.querySelectorAll('.fx-marquee-row')]
    const offsets = rows.map(() => 0)
    let last = position()
    let boost = 0
    let visible = true
    let frame = 0
    const views = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    views.observe(element)
    const tick = () => {
      const now = position()
      boost += (Math.min(Math.abs(now - last), 60) - boost) * 0.12
      last = now
      if (visible && !document.hidden)
        rows.forEach((row, index) => {
          const half = row.scrollWidth / 2
          if (!half) return
          offsets[index] = (offsets[index] + 0.45 + boost * 0.35) % half
          const shift = index % 2 ? offsets[index] - half : -offsets[index]
          row.style.transform = `translate3d(${shift}px, 0, 0)`
        })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      views.disconnect()
    }
  }, [root])
}

export default function BigMarquee({ rows, image }) {
  const root = useRef(null)
  useScrollVelocity(root)
  return (
    <div ref={root} className="fx-marquee" aria-hidden="true" dir="ltr" style={{ '--fx-marquee-image': `url("${image}")` }}>
      {rows.map((words, index) => (
        <div key={index} className="fx-marquee-row">
          {[...words, ...words, ...words, ...words].map((word, position) => (
            <span key={position} className={position % 2 ? 'outline' : ''}>
              {word}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
