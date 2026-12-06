import { useEffect, useState } from 'react'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function useSlides(count, interval = 6000) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || count < 2 || reducedMotion()) return undefined
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % count)
    }, interval)
    return () => clearInterval(timer)
  }, [count, interval, paused, index])
  return { index, setIndex, paused, setPaused, interval }
}

export function SlideStack({ slides, index }) {
  return (
    <div className="fx-slides" aria-hidden="true">
      {slides.map((slide, position) => (
        <img
          key={slide.src}
          src={slide.src}
          alt=""
          decoding="async"
          loading={position ? 'lazy' : 'eager'}
          className={position === index ? 'active' : ''}
        />
      ))}
    </div>
  )
}

export function SlideDots({ slides, slider, label }) {
  return (
    <div
      className="fx-slide-dots"
      role="group"
      aria-label={label}
      onPointerEnter={() => slider.setPaused(true)}
      onPointerLeave={() => slider.setPaused(false)}
    >
      {slides.map((slide, position) => (
        <button
          key={slide.src}
          type="button"
          aria-label={`${label} ${position + 1}`}
          aria-current={position === slider.index}
          className={position === slider.index ? 'active' : ''}
          style={{ '--fx-slide-time': `${slider.interval}ms` }}
          onClick={() => slider.setIndex(position)}
        >
          <i />
        </button>
      ))}
      <span key={slider.index}>{slides[slider.index].caption}</span>
    </div>
  )
}
