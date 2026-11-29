import { ApiError, request } from './api.js'

const roles = ['CUSTOMER', 'WORKER', 'ADMIN']
function idPath(id) {
  if (!/^[1-9]\d*$/.test(String(id))) throw new Error('Invalid record ID.')
  return `${id}/`
}
function query(params = {}) {
  const values = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value != null) values.set(key, String(value))
  }
  return values.size ? `?${values}` : ''
}
function listingPath(role) {
  if (!roles.includes(role)) throw new Error('Sign in to view jobs.')
  return role === 'ADMIN' ? '/job-listings/' : `/${role.toLowerCase()}/job-listings/`
}
async function list(path, params, signal) {
  const result = await request(`${path}${query(params)}`, { auth: true, signal })
  if (!Array.isArray(result.data)) throw new ApiError('The server returned an invalid list.')
  return result
}
const mutate = (path, body, method = 'POST') => request(path, { auth: true, method, body })
export const listJobs = (role, params, signal) => list(listingPath(role), params, signal)
export const getJob = async (id, signal) => (await request(`${listingPath('CUSTOMER')}${idPath(id)}`, { auth: true, signal })).data
export const saveJob = (body, id) => mutate(`${listingPath('CUSTOMER')}${id == null ? '' : idPath(id)}`, body, id == null ? 'POST' : 'PATCH')
export const cancelJob = (id) => mutate(`${listingPath('CUSTOMER')}${idPath(id)}cancel/`)
export const listJobProposals = (id, params, signal) => list(`${listingPath('CUSTOMER')}${idPath(id)}proposals/`, params, signal)
export const approveProposal = (id) => mutate(`/customer/proposals/${idPath(id)}approve/`)
export const sendProposal = (id, body) => mutate(`${listingPath('WORKER')}${idPath(id)}proposals/`, body)
export const listMyProposals = (params, signal) => list('/worker/proposals/', params, signal)
export const withdrawProposal = (id) => mutate(`/worker/proposals/${idPath(id)}withdraw/`)
export const listBookings = (params, signal) => list('/bookings/', params, signal)
export const getBooking = async (id, signal) => (await request(`/bookings/${idPath(id)}`, { auth: true, signal })).data
const allowedActions = ['accept', 'decline', 'cancel', 'resolve_cancel_request', 'complete']
export async function getBookingActions(id, signal) {
  const { data } = await request(`/bookings/${idPath(id)}available-actions/`, { auth: true, signal })
  const actions = Array.isArray(data) ? data : data?.actions
  if (!Array.isArray(actions) || actions.some((action) => !allowedActions.includes(action))) {
    throw new ApiError('Booking actions are unavailable. Please refresh or contact support.', 502)
  }
  return actions
}
export function bookingAction(id, action, body) {
  if (!allowedActions.includes(action)) throw new Error('Unsupported booking action.')
  const path = action === 'resolve_cancel_request' ? 'cancel-request/resolve' : action
  return mutate(`/bookings/${idPath(id)}${path}/`, body)
}
