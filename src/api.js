import { BASE_URL } from './config.js'

// Minimal API client for the GharWork auth module.
// Handles the standard { success, message, data } envelope, bearer tokens,
// and a one-time 401 -> refresh retry. Refresh tokens rotate, so we always
// store the newest one.

const ACCESS_KEY = 'gw_access'
const REFRESH_KEY = 'gw_refresh'

export function getAccess() {
  try {
    return localStorage.getItem(ACCESS_KEY) || ''
  } catch {
    return ''
  }
}
export function getRefresh() {
  try {
    return localStorage.getItem(REFRESH_KEY) || ''
  } catch {
    return ''
  }
}
export function hasTokens() {
  return Boolean(getAccess() && getRefresh())
}
export function setTokens({ access, refresh } = {}) {
  try {
    if (access) localStorage.setItem(ACCESS_KEY, access)
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
  } catch {
    /* ignore storage errors */
  }
}
export function clearTokens() {
  try {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  } catch {
    /* ignore */
  }
}

async function parseJson(res) {
  try {
    return await res.json()
  } catch {
    return null
  }
}

// Token refresh is NOT wrapped in the standard envelope (SimpleJWT default).
async function refreshAccess() {
  const refresh = getRefresh()
  if (!refresh) throw new Error('No refresh token')
  const res = await fetch(`${BASE_URL}/api/v1/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  const json = await parseJson(res)
  if (!res.ok || !json?.access) {
    clearTokens()
    throw new Error('Session expired')
  }
  setTokens({ access: json.access, refresh: json.refresh || refresh })
  return json.access
}

async function request(path, { method = 'GET', body, auth = false, _retried = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const access = getAccess()
    if (access) headers.Authorization = `Bearer ${access}`
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  })

  // Access expired → refresh once, then retry the original request.
  if (res.status === 401 && auth && !_retried && getRefresh()) {
    await refreshAccess()
    return request(path, { method, body, auth, _retried: true })
  }

  const json = await parseJson(res)
  if (!res.ok || (json && json.success === false)) {
    const err = new Error(json?.message || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return json
}

/* ---- Auth & account ---- */

// Exchange a Google ID token for GharWork tokens; stores them on success.
export async function googleSignIn(idToken) {
  const json = await request('/api/v1/auth/google/', {
    method: 'POST',
    body: { id_token: idToken },
  })
  const data = json?.data || {}
  if (data.tokens) setTokens(data.tokens)
  return data
}

export async function getMe() {
  const json = await request('/api/v1/auth/me/', { auth: true })
  return json?.data
}

export async function setRole(roleKey) {
  const json = await request('/api/v1/auth/role/', {
    method: 'POST',
    auth: true,
    body: { role_key: roleKey },
  })
  return json?.data
}

export async function logout() {
  const refresh = getRefresh()
  try {
    if (refresh) {
      await request('/api/v1/auth/logout/', { method: 'POST', auth: true, body: { refresh } })
    }
  } finally {
    clearTokens()
  }
}

/* ---- Profiles ---- */

// Create/complete the customer profile (create-or-update on the backend).
export async function createCustomerProfile(profile) {
  const json = await request('/api/v1/profiles/customer/', {
    method: 'POST',
    auth: true,
    body: profile,
  })
  return json?.data
}
