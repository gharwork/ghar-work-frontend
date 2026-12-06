import { useRef } from 'react'

const RADIUS = 15
const LENGTH = 2 * Math.PI * RADIUS

export default function CountdownRing({ remaining, children }) {
  const peak = useRef(remaining)
  if (remaining > peak.current) peak.current = remaining
  const left = peak.current ? remaining / peak.current : 0
  return (
    <p className="fx-countdown" data-ended={remaining ? undefined : ''}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r={RADIUS} />
        <circle cx="18" cy="18" r={RADIUS} strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - left)} />
      </svg>
      <span>{children}</span>
    </p>
  )
}
