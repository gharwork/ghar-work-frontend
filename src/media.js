const env = import.meta.env

const slot = (name, fallback = '') => env[`VITE_IMAGE_${name}`] || fallback

export const media = {
  customerHero: slot('CUSTOMER_HERO', '/home-interior.webp'),
  workerHero: slot('WORKER_HERO', '/home-repair.webp'),
  jobsHero: slot('JOBS_HERO', '/home-plumbing.webp'),
  postJob: slot('POST_JOB', '/home-cleaning.webp'),
  categories: {
    CLEANING: slot('CATEGORY_CLEANING', '/home-cleaning.webp'),
    PLUMBING: slot('CATEGORY_PLUMBING', '/home-plumbing.webp'),
    ELECTRICIAN: slot('CATEGORY_ELECTRICIAN', '/home-repair.webp'),
    AC_REPAIR: slot('CATEGORY_AC_REPAIR', '/home-repair.webp'),
    CARPENTER: slot('CATEGORY_CARPENTER', '/home-interior.webp'),
    PAINTER: slot('CATEGORY_PAINTER', '/home-interior.webp'),
  },
}

const keywordImages = [
  [/clean|maid|wash|laundry/i, 'CLEANING'],
  [/plumb|pipe|sanitary|water/i, 'PLUMBING'],
  [/electric|wiring|light/i, 'ELECTRICIAN'],
  [/\bac\b|air|cool|fridge|appliance/i, 'AC_REPAIR'],
  [/carpent|wood|furniture/i, 'CARPENTER'],
  [/paint|decor|interior/i, 'PAINTER'],
]

const keywordIcons = [
  [/clean|maid|wash|laundry/i, 'sparkle'],
  [/plumb|pipe|sanitary|water/i, 'drop'],
  [/electric|wiring|light/i, 'bolt'],
  [/\bac\b|air|cool|fridge/i, 'snow'],
  [/paint|decor|interior/i, 'paint'],
  [/garden|lawn|plant/i, 'leaf'],
]

function match(table, category) {
  const text = `${category?.service_key || ''} ${category?.service_name || ''}`
  return table.find(([pattern]) => pattern.test(text))?.[1]
}

export function categoryImage(category) {
  const key = category?.service_key
  return slot(`CATEGORY_${key}`) || media.categories[key] || media.categories[match(keywordImages, category)] || ''
}

export const categoryIcon = (category) => match(keywordIcons, category) || 'tool'
