const COLOURS = ['--site-light', '--site-dark']
const EXTRA = ['#ffd166', '#7ad7ff', '#ff8ad8', '#5fd0a0']

export function celebrate({ pieces = 120, duration = 2600 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const ratio = Math.min(devicePixelRatio || 1, 2)
  const width = innerWidth
  const height = innerHeight
  const root = getComputedStyle(document.documentElement)
  const palette = [...COLOURS.map((name) => root.getPropertyValue(name).trim()).filter(Boolean), ...EXTRA]
  canvas.className = 'fx-confetti'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.width = width * ratio
  canvas.height = height * ratio
  context.scale(ratio, ratio)
  document.body.append(canvas)

  const bits = Array.from({ length: pieces }, (_, index) => {
    const side = index % 2 ? 1 : -1
    return {
      x: width / 2 + side * width * 0.18,
      y: height * 0.62,
      dx: -side * (Math.random() * 5 - 1) + (Math.random() - 0.5) * 9,
      dy: -(8 + Math.random() * 11),
      size: 5 + Math.random() * 6,
      spin: Math.random() * Math.PI,
      turn: (Math.random() - 0.5) * 0.4,
      colour: palette[index % palette.length],
    }
  })
  const started = performance.now()
  const frame = (now) => {
    const elapsed = now - started
    context.clearRect(0, 0, width, height)
    context.globalAlpha = Math.max(0, 1 - Math.max(0, elapsed - duration * 0.6) / (duration * 0.4))
    for (const bit of bits) {
      bit.dy += 0.32
      bit.dx *= 0.99
      bit.x += bit.dx
      bit.y += bit.dy
      bit.spin += bit.turn
      context.save()
      context.translate(bit.x, bit.y)
      context.rotate(bit.spin)
      context.fillStyle = bit.colour
      context.fillRect(-bit.size / 2, -bit.size / 4, bit.size, bit.size / 2)
      context.restore()
    }
    if (elapsed < duration) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
