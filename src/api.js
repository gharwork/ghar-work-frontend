import { BASE_URL } from './config.js'

const ACCESS_KEY = 'gw_access'
const REFRESH_KEY = 'gw_refresh'
let refreshFlight = null
let generation = 0
let memoryTokens = null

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

export function setTokens({ access, refresh }) {
  if (!access || !refresh)
    throw new Error('Invalid session response. Please sign in again.')
  memoryTokens = { access, refresh }
  try {
    localStorage.setItem(ACCESS_KEY, access)
    localStorage.setItem(REFRESH_KEY, refresh)
  } catch {
    window.dispatchEvent(new Event('gw:session-only'))
  }
}

export function clearTokens() {
  generation += 1
  memoryTokens = { access: '', refresh: '' }
  try {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  } catch {}
}

export class ApiError extends Error {
  constructor(message, status = 0, fields = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

function expire() {
  clearTokens()
  window.dispatchEvent(new Event('gw:session-expired'))
  return new ApiError('Your session has expired. Please sign in again.', 401)
}

async function transport(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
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
  try {
    response = await fetch(`${BASE_URL}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    try {
      payload = await response.json()
    } catch {
      throw new ApiError(
        'The server returned an unreadable response. Please try again.',
        response.status
      )
    }
  } catch (error) {
    if (signal?.aborted)
      throw new DOMException('Request cancelled.', 'AbortError')
    if (timedOut)
      throw new ApiError(
        'The request timed out. Check your connection and try again.'
      )
    if (error instanceof ApiError) throw error
    throw new ApiError(
      'Unable to reach GharWork. Check your connection and try again.'
    )
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', cancel)
  }
  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status}).`,
      response.status,
      payload?.data
    )
  }
  if (payload?.success !== true || !Object.hasOwn(payload, 'data')) {
    throw new ApiError(
      'The server returned an unexpected response.',
      response.status
    )
  }
  return payload
}

async function refreshAccess() {
  if (refreshFlight) return refreshFlight
  const refresh = getRefresh()
  if (!refresh) throw expire()
  const session = generation
  const flight = (async () => {
    try {
      const { data } = await transport('/auth/token/refresh/', {
        method: 'POST',
        body: { refresh },
      })
      if (session !== generation)
        throw new ApiError('The session has changed. Please try again.', 401)
      if (!data?.access || !data?.refresh)
        throw new ApiError(
          'Invalid token refresh response. Please try again.',
          502
        )
      setTokens(data)
      return data.access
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
  const { data } = await request(path, { method: 'POST', body })
  generation += 1
  setTokens(data?.tokens || {})
  return data
}

export const googleSignIn = (idToken) =>
  signIn('/auth/google/', { id_token: idToken })
export const verifyPhone = (phone, code) =>
  signIn('/auth/phone/verify-otp/', { phone, code })
export const requestPhone = async (phone, link = false) => {
  const { data } = await request('/auth/phone/request-otp/', {
    method: 'POST',
    auth: link,
    body: { phone, ...(link ? { purpose: 'phone_link' } : {}) },
  })
  return data
}
export const linkPhone = async (phone, code) =>
  (
    await request('/auth/phone/verify-otp/', {
      method: 'POST',
      auth: true,
      body: { phone, code, purpose: 'phone_link' },
    })
  ).data
export const getMe = async () =>
  (await request('/auth/me/', { auth: true })).data
export const setRole = async (role_key) =>
  (
    await request('/auth/role/', {
      method: 'POST',
      auth: true,
      body: { role_key },
    })
  ).data
export async function logout() {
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
export const listRoles = (signal) => allPages('/roles/roles/', signal)
export const listCategories = (signal) =>
  allPages('/categories/service-categories/', signal)

function profilePath(role, id) {
  if (!['CUSTOMER', 'WORKER'].includes(role))
    throw new Error('Unsupported profile role.')
  if (id != null && !/^[1-9]\d*$/.test(String(id)))
    throw new Error('Invalid profile ID.')
  return `/profiles/${role.toLowerCase()}/${id == null ? '' : `${id}/`}`
}
export const getProfile = async (role, id, signal) =>
  (
    await request(profilePath(role, id), {
      auth: !(role === 'WORKER' && id != null),
      signal,
    })
  ).data
export const saveProfile = async (role, profile, id) => {
  const body = { ...profile }
  if (role === 'WORKER' && Object.hasOwn(body, 'category_ids')) {
    body.categories = body.category_ids
    delete body.category_ids
  }
  return (
    await request(profilePath(role, id), {
      method: id == null ? 'POST' : 'PATCH',
      auth: true,
      body,
    })
  ).data
}
export const createCustomerProfile = (profile) =>
  saveProfile('CUSTOMER', profile)
export const deleteProfile = (role, id) =>
  request(profilePath(role, id), { method: 'DELETE', auth: true })

const adminPaths = {
  users: '/auth/admin/user/',
  workers: '/profiles/admin/worker/',
  customers: '/profiles/admin/customer/',
}
function adminPath(kind, id) {
  if (!Object.hasOwn(adminPaths, kind))
    throw new Error('Unsupported admin resource.')
  if (id != null && !/^[1-9]\d*$/.test(String(id)))
    throw new Error('Invalid resource ID.')
  return `${adminPaths[kind]}${id == null ? '' : `${id}/`}`
}
export const adminList = (kind, params, signal) =>
  request(`${adminPath(kind)}${queryString(params)}`, { auth: true, signal })
export const adminStatus = (id, is_active) =>
  request(`${adminPath('users', id)}status/`, {
    method: 'PATCH',
    auth: true,
    body: { is_active },
  })
export const adminVerify = (id, is_verified_worker) =>
  request(`${adminPath('workers', id)}verify/`, {
    method: 'PATCH',
    auth: true,
    body: { is_verified_worker },
  })
export const adminDelete = (kind, id) => {
  if (kind === 'users') throw new Error('Account deletion is not supported.')
  return request(adminPath(kind, id), { method: 'DELETE', auth: true })
}
