import { useLayoutEffect, useRef } from 'react'

export default function NavPill({ active }) {
  const pill = useRef(null)
  useLayoutEffect(() => {
    const element = pill.current
    const nav = element.parentElement
    const place = () => {
      const item = nav.querySelector('.gw-nav-item.active')
      element.style.opacity = item ? '1' : '0'
      if (!item) return
      element.style.transform = `translateY(${item.offsetTop}px)`
      element.style.height = `${item.offsetHeight}px`
    }
    place()
    const sizes = new ResizeObserver(place)
    sizes.observe(nav)
    return () => sizes.disconnect()
  }, [active])
  return <span ref={pill} className="fx-nav-pill" aria-hidden="true" />
}
