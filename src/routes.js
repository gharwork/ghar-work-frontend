const cleanPath = pathname => pathname.replace(/\/+$/, '')
const directMessage = /^messages\/(t[1-9]\d*)$/

export function workspaceRoute({ pathname, hash }, state) {
  const path = cleanPath(pathname)
  if (path === '/messages' && typeof state?.gwDirectThread === 'string') {
    const thread = `messages/${state.gwDirectThread}`
    if (directMessage.test(thread)) return thread
  }
  return path ? path.slice(1) : hash.slice(1)
}

export function workspaceLocation(route) {
  const thread = directMessage.exec(route)?.[1] ?? null
  return { pathname: thread ? '/messages' : `/${route}`, thread }
}

export function isAdminRoute({ pathname }) {
  return /^\/admin(?:\/|$)/.test(pathname)
}

export function adminRoute({ pathname, hash }) {
  return cleanPath(pathname).slice('/admin'.length + 1) || hash.slice(1)
}
