import { request } from './api.js'

export const DEFAULT_COLORS = { light_accent: '#6821f7', dark_accent: '#c6a5ff' }

function parseColors({ data }) {
  if (!Object.keys(DEFAULT_COLORS).every(key => typeof data?.[key] === 'string' && /^#[0-9a-f]{6}$/i.test(data[key]))) {
    throw new Error('The server returned invalid site colors.')
  }
  return { light_accent: data.light_accent.toLowerCase(), dark_accent: data.dark_accent.toLowerCase(),
    appearance: data.appearance || {} }
}

export const fetchSiteColors = signal => request('/site/theme/', { signal }).then(parseColors)
export const saveSiteColors = body =>
  request('/admin/settings/theme/', { method: 'PUT', auth: true, body }).then(parseColors)

// Keep accent text legible on the tinted surfaces even for extreme picker values.
export function readableAccent(hex, dark) {
  let rgb = hex.slice(1).match(/../g).map(value => parseInt(value, 16))
  for (;;) {
    const [r, g, b] = rgb.map(value => {
      const s = value / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
    if (dark ? luminance >= 0.42 : luminance <= 0.12) break
    rgb = rgb.map(value => Math.round(value * 0.9 + (dark ? 25.5 : 0)))
  }
  return '#' + rgb.map(value => value.toString(16).padStart(2, '0')).join('')
}
