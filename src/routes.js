const cleanPath = pathname => pathname.replace(/\/+$/, '')

export function workspaceRoute({ pathname, hash }) {
  const path = cleanPath(pathname)
  return path ? path.slice(1) : hash.slice(1)
}

export function isAdminRoute({ pathname }) {
  return /^\/admin(?:\/|$)/.test(pathname)
}

export function adminRoute({ pathname, hash }) {
  return cleanPath(pathname).slice('/admin'.length + 1) || hash.slice(1)
}
