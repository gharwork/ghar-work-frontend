export function requestNavigation(proceed) {
  const event = new CustomEvent('gw:before-navigate', {
    cancelable: true,
    detail: { proceed },
  })
  const allowed = window.dispatchEvent(event)
  if (allowed) proceed()
  return allowed
}
