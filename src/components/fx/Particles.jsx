import { useEffect, useRef } from 'react'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const random = (min, max) => min + Math.random() * (max - min)

function createDot(width, height) {
  return {
    x: random(0, width),
    y: random(0, height),
    size: random(0.6, 1.9),
    alpha: 0,
    target: random(0.15, 0.7),
    dx: random(-0.12, 0.12),
    dy: random(-0.12, 0.12),
    pull: random(0.4, 4),
    shiftX: 0,
    shiftY: 0,
  }
}

function startField(canvas, quantity) {
  const context = canvas.getContext('2d')
  const still = reducedMotion()
  const pointer = { x: 0, y: 0 }
  let dots = []
  let width = 0
  let height = 0
  let frame = 0
  let visible = true

  const resize = () => {
    const bounds = canvas.getBoundingClientRect()
    width = bounds.width
    height = bounds.height
    if (!width || !height) return
    const ratio = Math.min(devicePixelRatio || 1, 2)
    canvas.width = width * ratio
    canvas.height = height * ratio
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    const count = Math.round(quantity * (width < 640 ? 0.5 : 1))
    dots = Array.from({ length: count }, () => createDot(width, height))
    if (still) draw()
  }

  const draw = () => {
    context.clearRect(0, 0, width, height)
    context.fillStyle = getComputedStyle(canvas).color
    for (const dot of dots) {
      if (still) dot.alpha = dot.target
      else {
        dot.alpha += (dot.target - dot.alpha) * 0.03
        dot.x += dot.dx
        dot.y += dot.dy
        dot.shiftX += (pointer.x / (50 / dot.pull) - dot.shiftX) / 40
        dot.shiftY += (pointer.y / (50 / dot.pull) - dot.shiftY) / 40
        if (dot.x < -8 || dot.x > width + 8 || dot.y < -8 || dot.y > height + 8)
          Object.assign(dot, createDot(width, height))
      }
      context.globalAlpha = dot.alpha
      context.beginPath()
      context.arc(dot.x + dot.shiftX, dot.y + dot.shiftY, dot.size, 0, Math.PI * 2)
      context.fill()
    }
  }

  const loop = () => {
    if (visible && !document.hidden && width && height) draw()
    frame = requestAnimationFrame(loop)
  }
  const move = (event) => {
    const bounds = canvas.getBoundingClientRect()
    pointer.x = event.clientX - bounds.left - bounds.width / 2
    pointer.y = event.clientY - bounds.top - bounds.height / 2
  }

  const sizes = new ResizeObserver(resize)
  const views = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
  sizes.observe(canvas)
  views.observe(canvas)
  if (!still) {
    addEventListener('pointermove', move, { passive: true })
    frame = requestAnimationFrame(loop)
  }
  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('pointermove', move)
    sizes.disconnect()
    views.disconnect()
  }
}

export default function Particles({ quantity = 70, className = '' }) {
  const canvas = useRef(null)
  useEffect(() => startField(canvas.current, quantity), [quantity])
  return <canvas ref={canvas} className={`fx-particles ${className}`} aria-hidden="true" />
}
