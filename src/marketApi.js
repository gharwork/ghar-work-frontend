import { ApiError, request } from './api.js'

function idPath(id) {
  if (!/^[1-9]\d*$/.test(String(id))) throw new Error('Invalid record ID.')
  return `${id}/`
}

function query(params = {}) {
  const values = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value != null && value !== false) values.set(key, String(value))
  }
  return values.size ? `?${values}` : ''
}

async function read(path, signal) {
  return (await request(path, { auth: true, signal })).data
}

async function page(path, params, signal) {
  const result = await request(`${path}${query(params)}`, { auth: true, signal })
  if (!Array.isArray(result.data)) throw new ApiError('The server returned an invalid list.')
  return { rows: result.data, pagination: result.pagination || null }
}

async function write(path, body, method = 'POST') {
  return (await request(path, { auth: true, method, body })).data
}

export const listDirectoryCategories = (signal) => read('/directory/categories/', signal)
export const searchWorkers = (params, signal) => page('/directory/workers/', params, signal)
export const getDirectoryWorker = (id, signal) => read(`/directory/workers/${idPath(id)}`, signal)
export const revealWorkerPhone = async (id) =>
  (await write(`/directory/workers/${idPath(id)}contact/`)).phone

export const listMyServices = (signal) => read('/profiles/worker-services/', signal)
export const createService = (body) => write('/profiles/worker-services/', body)
export const updateService = (id, body) =>
  write(`/profiles/worker-services/${idPath(id)}`, body, 'PATCH')
export const deleteService = (id) =>
  write(`/profiles/worker-services/${idPath(id)}`, undefined, 'DELETE')

export const searchMarketJobs = (params, signal) => page('/worker/job-listings/', params, signal)
export const getMarketJob = (id, signal) => read(`/worker/job-listings/${idPath(id)}`, signal)
export const countNewJobs = async (since, signal) =>
  (await read(`/worker/job-listings/summary/${query({ since })}`, signal)).new_jobs
export const renewJob = (id) => write(`/customer/job-listings/${idPath(id)}renew/`)

export const startThread = (body) => write('/chat/threads/', body)
export const setThreadBlocked = (id, blocked) =>
  write(`/chat/threads/${idPath(id)}block/`, { blocked })
export const reportThread = (id, body) => write(`/chat/threads/${idPath(id)}report/`, body)
export const hireFromThread = (id, body) => write(`/chat/threads/${idPath(id)}hire/`, body)

export const threadRoute = (thread) =>
  `messages/${thread.kind === 'direct' ? `t${thread.threadId}` : thread.bookingId}`
