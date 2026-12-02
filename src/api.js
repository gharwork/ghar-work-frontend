import { BASE_URL, SELF_PROFILE_PATHS, API_PATHS, DOCUMENTED_API, PRODUCTION_API } from './config.js'

const ACCESS_KEY = 'gw_access'
const REFRESH_KEY = 'gw_refresh'
const SESSION_KEY = 'gw_account_session'
let refreshFlight = null
let generation = 0
let memoryTokens = null
let currentAccount = null
let persistedTokens = false
const profileReferences = new Map()

function stored(key) {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

export const getAccess = () => memoryTokens?.access ?? stored(ACCESS_KEY)
export const getRefresh = () => memoryTokens?.refresh ?? stored(REFRESH_KEY)
export const hasTokens = () => Boolean(getRefresh())

export function setTokens({ access, refresh }, { rotating = false } = {}) {
  if (typeof access !== 'string' || !access || typeof refresh !== 'string' || !refresh)
    throw new Error('Invalid session response. Please sign in again.')
  if (!rotating) {
    generation += 1
    currentAccount = null
    refreshFlight = null
  }
  memoryTokens = { access, refresh }
  try {
    localStorage.setItem(ACCESS_KEY, access)
    localStorage.setItem(REFRESH_KEY, refresh)
    if (!rotating) localStorage.setItem(SESSION_KEY, globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`)
    persistedTokens = true
  } catch {
    persistedTokens = false
    // Remove a partially persisted pair so a reload cannot combine two sessions.
    try { localStorage.removeItem(ACCESS_KEY); localStorage.removeItem(REFRESH_KEY); localStorage.removeItem(SESSION_KEY) } catch {}
    window.dispatchEvent(new Event('gw:session-only'))
  }
}

export function clearTokens() {
  generation += 1
  memoryTokens = { access: '', refresh: '' }
  currentAccount = null
  refreshFlight = null
  persistedTokens = false
  try {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(SESSION_KEY)
  } catch {}
}

window.addEventListener('storage', (event) => {
  if (event.key !== null && ![ACCESS_KEY, REFRESH_KEY, SESSION_KEY].includes(event.key)) return
  const access = stored(ACCESS_KEY), refresh = stored(REFRESH_KEY)
  if (!access || !refresh) {
    if (getAccess() || getRefresh() || currentAccount || event.oldValue) expire()
    return
  }
  memoryTokens = { access, refresh }
  persistedTokens = true
  if (event.key === SESSION_KEY || event.key === null) {
    generation += 1
    currentAccount = null
    refreshFlight = null
    window.dispatchEvent(new Event('gw:session-changed'))
  }
})

export class ApiError extends Error {
  constructor(message, status = 0, fields = null, details = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
    this.code = details.code || 'request_failed'
    this.diagnostics = details.diagnostics || null
  }
}

export const isMissingProfile = (error) =>
  error?.code === 'profile_missing'

export const isMissingRoute = (error) =>
  error?.status === 404 && error.code === 'invalid_response' && error.diagnostics?.contentType === 'text/html'

function expire() {
  clearTokens()
  window.dispatchEvent(new Event('gw:session-expired'))
  return new ApiError('Your session has expired. Please sign in again.', 401)
}

async function transport(path, { method = 'GET', body, token, signal, health = false, historyToken } = {}) {
  const headers = { Accept: 'application/json' }
  const isForm = body instanceof URLSearchParams
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  if (historyToken) headers['X-Muvlk-History'] = historyToken
  const diagnostics = {
    method,
    path: `${health ? '' : '/api/v1'}${path.split('?')[0]}`,
    occurredAt: new Date().toISOString(),
  }
  const controller = new AbortController()
  const cancel = () => controller.abort()
  signal?.addEventListener('abort', cancel, { once: true })
  if (signal?.aborted) cancel()
  let timedOut = false
  const timeout = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, 20000)
  let response
  let payload
  const invalidResponse = () =>
    new ApiError(
      response.status >= 500
        ? `GharWork is temporarily unavailable (HTTP ${response.status}). Please try again shortly.`
        : `The server returned an invalid response (HTTP ${response.status}). Please try again.`,
      response.status,
      null,
      { code: 'invalid_response', diagnostics }
    )
  try {
    response = await fetch(`${BASE_URL}${health ? '' : '/api/v1'}${path}`, {
      method,
      headers,
      body: isForm || body === undefined ? body : JSON.stringify(body),
      signal: controller.signal,
    })
    const contentType = response.headers.get('content-type')?.split(';')[0].trim()
    diagnostics.contentType = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i.test(
      contentType || ''
    )
      ? contentType
      : null
    const requestId = response.headers.get('x-vercel-id')
    if (/^[a-z0-9:._-]{1,180}$/i.test(requestId || ''))
      diagnostics.requestId = requestId
    try {
      payload = await response.json()
    } catch {
      throw invalidResponse()
    }
  } catch (error) {
    if (signal?.aborted)
      throw new DOMException('Request cancelled.', 'AbortError')
    if (timedOut)
      throw new ApiError(
        'The request timed out. Check your connection and try again.',
        0,
        null,
        { diagnostics }
      )
    if (error instanceof ApiError) throw error
    throw new ApiError(
      'Unable to reach GharWork. Check your connection and try again.',
      0,
      null,
      { diagnostics }
    )
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', cancel)
  }
  if (health) return { healthy: response.ok && payload?.status === 'healthy' && payload?.database?.status === 'connected' }
  if (
    typeof payload?.success !== 'boolean' ||
    !Object.hasOwn(payload, 'data') ||
    (!response.ok && payload.success)
  )
    throw invalidResponse()
  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      typeof payload.message === 'string' && payload.message
        ? payload.message
        : `Request failed (${response.status}).`,
      response.status,
      payload.data,
      { code: 'api_error', diagnostics }
    )
  }
  return payload
}

async function refreshAccess() {
  if (refreshFlight) return refreshFlight
  const refresh = getRefresh()
  const accessAtStart = getAccess()
  if (!refresh) throw expire()
  const session = generation
  const flight = (async () => {
    try {
      const rotate = async () => {
        if (session !== generation) throw new ApiError('The session has changed.', 401)
        // Web Locks coordinate rotating refresh tokens across tabs on this origin.
        const savedAccess = stored(ACCESS_KEY), savedRefresh = stored(REFRESH_KEY)
        if ((persistedTokens || memoryTokens == null) && savedAccess && savedRefresh && savedAccess !== accessAtStart) {
          memoryTokens = { access: savedAccess, refresh: savedRefresh }
          return savedAccess
        }
        const { data } = await transport('/auth/token/refresh/', {
        method: 'POST',
        body: { refresh: getRefresh() || refresh },
        })
      if (session !== generation)
        throw new ApiError('The session has changed. Please try again.', 401)
      if (!data?.access || !data?.refresh)
        throw new ApiError(
          'Invalid token refresh response. Please try again.',
          502
        )
      setTokens(data, { rotating: true })
      return data.access
      }
      return globalThis.navigator?.locks?.request
        ? await navigator.locks.request('gw:refresh', rotate)
        : await rotate()
    } catch (error) {
      if (error.status === 401 && session === generation) throw expire()
      throw error
    }
  })()
  refreshFlight = flight
  try {
    return await flight
  } finally {
    if (refreshFlight === flight) refreshFlight = null
  }
}

export async function request(path, { auth = false, ...options } = {}) {
  const session = generation
  const token = auth ? getAccess() : ''
  try {
    const payload = await transport(path, { ...options, token })
    if (auth && session !== generation)
      throw new ApiError('The session has changed.', 401)
    return payload
  } catch (error) {
    if (!auth || error.status !== 401 || session !== generation) throw error
    if (options.signal?.aborted) throw error
    const access =
      getAccess() && getAccess() !== token ? getAccess() : await refreshAccess()
    if (options.signal?.aborted) throw new DOMException('Request cancelled.', 'AbortError')
    if (session !== generation) throw new ApiError('The session has changed.', 401)
    const retryBody =
      path === '/auth/logout/' ? { refresh: getRefresh() } : options.body
    try {
      const payload = await transport(path, {
        ...options,
        body: retryBody,
        token: access,
      })
      if (session !== generation)
        throw new ApiError('The session has changed.', 401)
      return payload
    } catch (retryError) {
      if (retryError.status === 401 && session === generation) throw expire()
      throw retryError
    }
  }
}

async function signIn(path, body) {
  const session = generation
  const { data } = await request(path, { method: 'POST', body })
  if (session !== generation) throw new ApiError('The session has changed. Please sign in again.', 401)
  if (!Number.isInteger(data?.user?.id) || data.user.id <= 0) throw new ApiError('Invalid sign-in response. Please try again.', 502)
  setTokens(data?.tokens || {})
  if (validAccount(data.user) && (data.user.role_key == null || data.user.role_key === 'ADMIN' ||
      Object.hasOwn(data.user, data.user.role_key === 'CUSTOMER' ? 'customer_profile_id' : 'worker_profile_id'))) {
    currentAccount = data.user
  }
  return { ...data, account: currentAccount }
}

export const googleSignIn = (idToken, role_key) =>
  signIn('/auth/google/', { id_token: idToken, role_key })
export const adminSignIn = (username, password) =>
  signIn('/admin/auth/login/', { username, password })
export const getHealth = (signal) => transport('/', { signal, health: true })
export function normalizePhone(number) {
  const value = String(number ?? '').trim()
  const compact = value.replace(/[\s()-]/g, '')
  return /^03\d{9}$/.test(compact) ? '+92' + compact.slice(1) : value
}
export const verifyPhone = (phone, code, role_key) =>
  signIn(`${API_PATHS.phone}verify-otp/`, { phone: normalizePhone(phone), code, role_key })
export const requestPhone = async (phone, link = false) => {
  // A form-encoded sign-in request can go to the API without a CORS preflight.
  const body = new URLSearchParams({ phone: normalizePhone(phone) })
  if (link) body.set('purpose', 'phone_link')
  const { data } = await request(`${link ? '/auth/phone/' : API_PATHS.phone}request-otp/`, {
    method: 'POST',
    auth: link,
    body,
  })
  return data
}
export const linkPhone = async (phone, code) =>
  (
    await request('/auth/phone/verify-otp/', {
      method: 'POST',
      auth: true,
      body: { phone: normalizePhone(phone), code, purpose: 'phone_link' },
    })
  ).data
function validAccount(data) {
  return Number.isInteger(data?.id) && data.id > 0 && Object.hasOwn(data, 'role_key') &&
    (data.role_key === null || ['CUSTOMER', 'WORKER', 'ADMIN'].includes(data.role_key))
}
export const getMe = async () => {
  const data = (await request('/auth/me/', { auth: true })).data
  if (!validAccount(data))
    throw new ApiError('The server returned invalid account details. Please try again.', 502)
  currentAccount = data
  return currentAccount
}
export const setRole = async (role_key) =>
  (
    await request('/auth/role/', {
      method: 'POST',
      auth: true,
      body: { role_key },
    })
  ).data
export async function logout() {
  generation += 1
  refreshFlight = null
  try {
    if (getRefresh())
      await request('/auth/logout/', {
        method: 'POST',
        auth: true,
        body: { refresh: getRefresh() },
      })
  } finally {
    clearTokens()
  }
}

function queryString(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined)
      search.set(key, String(value))
  })
  return search.size ? `?${search}` : ''
}

async function allPages(path, signal) {
  const items = []
  let page = 1
  while (true) {
    const result = await request(
      `${path}${queryString({ page, page_size: 100 })}`,
      { signal }
    )
    if (!Array.isArray(result.data))
      throw new ApiError('The server returned an invalid list.')
    items.push(...result.data)
    if (!result.pagination?.next) return items
    page += 1
    if (page > 100)
      throw new ApiError(
        'The list is too large to load. Please contact support.'
      )
  }
}
async function catalogue(path, productionPath, signal) {
  if (!PRODUCTION_API) return allPages(path, signal)
  try {
    return await allPages(productionPath, signal)
  } catch (error) {
    if (!isMissingRoute(error)) throw error
    return allPages(path, signal)
  }
}
export const listRoles = (signal) => catalogue(API_PATHS.roles, '/roles/roles/', signal)
export const listCategories = (signal) => catalogue(API_PATHS.categories, '/categories/service-categories/', signal)

// Older production accounts have no profile references. Their singular endpoint
// resolves the owner from the JWT and uses the same base path for profile edits.
function productionSelfPath(role) {
  if (!PRODUCTION_API || currentAccount?.role_key !== role) return ''
  const field = role === 'CUSTOMER' ? 'customer_profile_id' : 'worker_profile_id'
  return Object.hasOwn(currentAccount, field) ? '' : `/profiles/${role.toLowerCase()}/`
}

function profilePath(role, id) {
  if (!['CUSTOMER', 'WORKER'].includes(role))
    throw new Error('Unsupported profile role.')
  if (id != null && !/^[1-9]\d*$/.test(String(id)))
    throw new Error('Invalid profile ID.')
  const base = productionSelfPath(role) || (role === 'CUSTOMER' ? API_PATHS.customers : API_PATHS.workers)
  return `${base}${id == null ? '' : `${id}/`}`
}
function profileReferenceKey(role) {
  return `gw_profile_${currentAccount?.id}_${role}`
}
export function rememberProfile(role, profile) {
  if (!currentAccount || currentAccount.role_key !== role || (profile?.user?.id ?? profile?.user) !== currentAccount.id || !Number.isInteger(profile?.id)) return profile
  if (!productionSelfPath(role)) currentAccount[role === 'CUSTOMER' ? 'customer_profile_id' : 'worker_profile_id'] = profile.id
  currentAccount.onboarding_step = 'ready'
  profileReferences.set(profileReferenceKey(role), profile.id)
  try { localStorage.setItem(profileReferenceKey(role), String(profile.id)) } catch {}
  return profile
}
export const getProfile = async (role, id, signal) => {
  const own = id == null
  profilePath(role, id)
  let path
  if (own) {
    if (!currentAccount) throw new ApiError('Load your account before loading your profile.', 401)
    if (currentAccount.role_key !== role) throw new ApiError('This profile does not match your account role.', 403)
    path = productionSelfPath(role) || SELF_PROFILE_PATHS[role]
    if (path && !/^\/profiles\/(customer|worker|customers|workers)\/(?:[a-z-]+\/)?$/.test(path)) throw new ApiError('Invalid self-profile configuration.')
    const reference = role === 'CUSTOMER' ? 'customer_profile_id' : 'worker_profile_id'
    if (Object.hasOwn(currentAccount, reference)) {
      // A server-confirmed null means onboarding is incomplete, even with a stale local ID.
      id = currentAccount[reference]
      if (id === null) throw new ApiError('Complete your profile to continue.', 404, null, { code: 'profile_missing' })
      if (!Number.isInteger(id) || id <= 0) throw new ApiError('The server returned invalid profile details. Please try again.', 502)
    } else if (!path) {
      throw new ApiError('We could not check your saved profile. Please try again shortly.', 503, null, { code: 'profile_contract_unavailable' })
    }
  }
  path ||= profilePath(role, id)
  let data
  try {
    data = (await request(path, { auth: role === 'CUSTOMER' || !!getAccess(), signal })).data
  } catch (error) {
    // Only an explicitly configured self-profile endpoint can confirm absence via 404.
    if (own && (path === SELF_PROFILE_PATHS[role] || path === productionSelfPath(role)) && error.status === 404 && error.code === 'api_error' &&
        (!productionSelfPath(role) || /profile (does not exist|not found)/i.test(error.message)))
      throw new ApiError('Complete your profile to continue.', 404, null, { code: 'profile_missing' })
    throw error
  }
  if (!data || !Number.isInteger(data.id) || data.id <= 0 || Array.isArray(data)) throw new ApiError('The server returned invalid profile details.', 502)
  if (own && (data.user?.id ?? data.user) !== currentAccount.id) throw new ApiError('The server returned a profile for a different account. Please try again.', 502)
  if (own && id != null && data.id !== id) throw new ApiError('The server returned an unexpected profile. Please try again.', 502)
  rememberProfile(role, data)
  return data
}
export const saveProfile = async (role, profile, id) => {
  const body = { ...profile }
  if (role === 'WORKER' && !DOCUMENTED_API && Object.hasOwn(body, 'category_ids')) {
    body.categories = body.category_ids
    delete body.category_ids
  }
  const saved = (
    await request(profilePath(role, id), {
      method: id == null ? 'POST' : 'PATCH',
      auth: true,
      body,
    })
  ).data
  if (!saved || !Number.isInteger(saved.id)) throw new ApiError('The server did not return the saved profile. Refresh before submitting again.', 502)
  return rememberProfile(role, saved)
}

export const getPublicWorker = async (id, signal) => {
  const data = (await request(profilePath('WORKER', id), { signal })).data
  if (!data || !Number.isInteger(data.id)) throw new ApiError('Invalid worker profile response.', 502)
  return data
}
export const createCustomerProfile = (profile) =>
  saveProfile('CUSTOMER', profile)
export const deleteProfile = async (role, id) => {
  const result = await request(profilePath(role, id), { method: 'DELETE', auth: true })
  try { localStorage.removeItem(profileReferenceKey(role)) } catch {}
  profileReferences.delete(profileReferenceKey(role))
  if (currentAccount?.role_key === role) {
    if (!productionSelfPath(role)) currentAccount[role === 'CUSTOMER' ? 'customer_profile_id' : 'worker_profile_id'] = null
    currentAccount.onboarding_step = 'complete_profile'
  }
  return result
}
