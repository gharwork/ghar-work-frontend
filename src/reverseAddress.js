export function googleAddress(components = [], formatted = '', placeId = '') {
  const part = type => {
    const item = components.find(component => component.types?.includes(type))
    return item?.longText || item?.long_name || ''
  }
  const street = [part('street_number'), part('route')].filter(Boolean).join(' ')
  return {
    formatted_address: formatted.slice(0, 500),
    address_line: (street || part('sublocality_level_1') || part('neighborhood') || formatted.split(',')[0]).trim().slice(0, 255),
    city: (part('locality') || part('postal_town') || part('administrative_area_level_3')).slice(0, 100),
    place_id: placeId,
  }
}

export async function lookupOpenStreetMap(point, signal) {
  const url = new URL('https://photon.komoot.io/reverse')
  url.search = new URLSearchParams({ lat: point.latitude.toFixed(5), lon: point.longitude.toFixed(5), lang: 'en' })
  const response = await fetch(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!response.ok) throw new Error('Address lookup unavailable')
  const feature = (await response.json()).features?.[0]?.properties
  if (!feature) throw new Error('Address unavailable')
  const street = [feature.housenumber, feature.street].filter(Boolean).join(' ')
  const area = street || feature.name || feature.district || feature.locality || ''
  const city = feature.city || feature.town || feature.village || ''
  const formatted = [...new Set([area, feature.district, city, feature.state, feature.country].filter(Boolean))].join(', ')
  if (!formatted) throw new Error('Address unavailable')
  return { address_line: area.slice(0, 255), city: city.slice(0, 100), formatted_address: formatted.slice(0, 500), place_id: '' }
}
