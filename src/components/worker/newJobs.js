import { useEffect, useState } from 'react'
import { countNewJobs } from '@/marketApi.js'

const REFRESH_MS = 120000
const EVENT = 'gw:jobs-seen'
const key = (userId) => `gw_jobs_seen_${userId}`

function lastSeen(userId) {
  try {
    return localStorage.getItem(key(userId)) || ''
  } catch {
    return ''
  }
}

export function markJobsSeen(userId) {
  try {
    localStorage.setItem(key(userId), new Date().toISOString())
  } catch {
    return
  }
  window.dispatchEvent(new Event(EVENT))
}

export function useNewJobCount(user) {
  const [count, setCount] = useState(0)
  const enabled = user?.role_key === 'WORKER' && Boolean(user.worker_profile_id)
  useEffect(() => {
    if (!enabled) {
      setCount(0)
      return undefined
    }
    let controller = new AbortController()
    const refresh = () => {
      controller.abort()
      controller = new AbortController()
      const since = lastSeen(user.id)
      if (!since) {
        setCount(0)
        return
      }
      countNewJobs(since, controller.signal).then(setCount, () => {})
    }
    if (!lastSeen(user.id)) markJobsSeen(user.id)
    refresh()
    const timer = setInterval(() => document.visibilityState === 'visible' && refresh(), REFRESH_MS)
    window.addEventListener(EVENT, refresh)
    return () => {
      controller.abort()
      clearInterval(timer)
      window.removeEventListener(EVENT, refresh)
    }
  }, [enabled, user?.id])
  return count
}
