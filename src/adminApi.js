import { ApiError, request } from './api.js'

const PROFILE_PATHS = { workers: '/profiles/workers/', customers: '/profiles/customers/' }

function recordPath(base, id, suffix = '') {
  if (!/^[1-9]\d*$/.test(String(id))) throw new Error('Invalid record ID.')
  return `${base}${id}/${suffix}`
}

function query(params = {}) {
  const values = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value != null) values.set(key, String(value))
  }
  return values.size ? `?${values}` : ''
}

async function list(path, params, signal) {
  const result = await request(`${path}${query(params)}`, { auth: true, signal })
  if (!Array.isArray(result.data) || typeof result.pagination?.count !== 'number')
    throw new ApiError('The server returned an invalid list.', 502)
  return { rows: result.data, pagination: result.pagination }
}

const mutate = (path, body, method = 'POST') => request(path, { auth: true, method, body })

function profilePath(kind, id) {
  if (!Object.hasOwn(PROFILE_PATHS, kind)) throw new Error('Unsupported profile type.')
  return recordPath(PROFILE_PATHS[kind], id)
}

export async function getStats(signal) {
  const { data } = await request('/admin/stats/', { auth: true, signal })
  if (!data?.users || !data.bookings || !Array.isArray(data.recent_activity))
    throw new ApiError('The server returned invalid dashboard data.', 502)
  return data
}

export const listUsers = (params, signal) => list('/users/', params, signal)
export const setJobPosting = (id, enabled) =>
  mutate(recordPath('/admin/users/', id, 'job-posting/'), { can_post_jobs: enabled }, 'PUT')
export const setUserStatus = (id, is_active, reason) =>
  mutate(recordPath('/users/', id), { is_active, reason }, 'PATCH')

export const setWorkerAward = (id, awarded) => mutate(recordPath('/admin/workers/', id, 'award/'), { awarded }, 'PUT')
export const listWorkers = (params, signal) => list(PROFILE_PATHS.workers, params, signal)
export const listCustomers = (params, signal) => list(PROFILE_PATHS.customers, params, signal)
export const deleteProfile = (kind, id) => mutate(profilePath(kind, id), undefined, 'DELETE')
export const setWorkerVerification = (id, is_verified, note) =>
  mutate(recordPath('/admin/workers/', id, 'verification/'), { is_verified, note })

export const listBookings = (params, signal) => list('/admin/bookings/', params, signal)
export const resolveCancelRequest = (id, decision, note) =>
  mutate(recordPath('/admin/bookings/', id, 'resolve-cancel/'), { decision, note })

export const listJobs = (params, signal) => list('/admin/job-listings/', params, signal)
export const reviewJob = (id, body) => mutate(recordPath('/admin/job-listings/', id, 'review/'), body)
export const reviewService = (id, body) => mutate(recordPath('/admin/worker-services/', id, 'review/'), body)
export const listServiceReviews = (params, signal) => list('/admin/worker-services/', params, signal)
export const cancelJob = (id, reason) =>
  mutate(recordPath('/admin/job-listings/', id, 'cancel/'), { reason })

export const listCategories = (params, signal) => list('/admin/categories/', params, signal)
export const createCategory = (service_name, image_url) =>
  mutate('/admin/categories/', { service_name, image_url })
export const updateCategory = (id, changes) =>
  mutate(recordPath('/admin/categories/', id), changes, 'PATCH')

export const listChatReports = (params, signal) => list('/admin/chat-reports/', params, signal)
export const resolveChatReport = (id, resolved) =>
  mutate(recordPath('/admin/chat-reports/', id, 'resolve/'), { resolved })

export const listAuditLogs = (params, signal) => list('/admin/audit-logs/', params, signal)
