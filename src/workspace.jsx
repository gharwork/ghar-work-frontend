import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { serviceById } from './catalogue.js'
import { cities } from './cities.js'
import { useCopy, useUi } from './Ui.jsx'

const WorkspaceContext = createContext(null)
const blank = {
  favorites: [],
  drafts: [],
  city: null,
  readEvents: [],
  message: '',
  compact: false,
}
function restore(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (!saved || typeof saved !== 'object') return blank
    return {
      favorites: Array.isArray(saved.favorites)
        ? saved.favorites.filter((id) => serviceById(id))
        : [],
      drafts: Array.isArray(saved.drafts)
        ? saved.drafts
            .filter(
              (draft) =>
                draft &&
                typeof draft.id === 'string' &&
                serviceById(draft.serviceId) &&
                /^\d{4}-\d{2}-\d{2}$/.test(draft.date) &&
                typeof draft.time === 'string' &&
                typeof draft.area === 'string' &&
                typeof draft.notes === 'string' &&
                typeof draft.createdAt === 'string'
            )
            .slice(0, 100)
        : [],
      city: cities.find((city) => city.name === saved.city?.name) || null,
      readEvents: Array.isArray(saved.readEvents)
        ? saved.readEvents.filter((id) => typeof id === 'string')
        : [],
      message:
        typeof saved.message === 'string' ? saved.message.slice(0, 2000) : '',
      compact: saved.compact === true,
    }
  } catch {
    return blank
  }
}

export function WorkspaceProvider({ user, city, children }) {
  const storageKey = `gharwork-ui:v1:${user?.id || user?.pk || 'guest'}`
  const [data, setData] = useState(() => restore(storageKey))
  const [online, setOnline] = useState(navigator.onLine)
  const { notify } = useUi()
  const copy = useCopy()
  const mounted = useRef(false)
  const storageWarned = useRef(false)
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      if (!storageWarned.current) {
        notify(
          copy(
            'Device storage is unavailable. Changes will last for this session only.',
            'ڈیوائس اسٹوریج دستیاب نہیں۔ تبدیلیاں صرف اس سیشن تک رہیں گی۔'
          ),
          'error'
        )
        storageWarned.current = true
      }
    }
  }, [data, storageKey, notify])
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine)
    window.addEventListener('online', sync)
    window.addEventListener('offline', sync)
    return () => {
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', sync)
    }
  }, [])
  const update = useCallback(
    (change) =>
      setData((previous) => ({
        ...previous,
        ...(typeof change === 'function' ? change(previous) : change),
      })),
    []
  )
  const toggleFavorite = (id) =>
    update((previous) => ({
      favorites: previous.favorites.includes(id)
        ? previous.favorites.filter((item) => item !== id)
        : [...previous.favorites, id],
    }))
  return (
    <WorkspaceContext.Provider
      value={{
        data,
        update,
        toggleFavorite,
        city: data.city || city,
        online,
        user,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export const useWorkspace = () => useContext(WorkspaceContext)
