const env = import.meta.env

const slot = (name, fallback = '') => env[`VITE_IMAGE_${name}`] || fallback

export const media = {
  customerHero: slot('CUSTOMER_HERO', '/home-interior.webp'),
  workerHero: slot('WORKER_HERO', '/home-repair.webp'),
  jobsHero: slot('JOBS_HERO', '/home-plumbing.webp'),
  postJob: slot('POST_JOB', '/home-cleaning.webp'),
}

const categoryPhotos = [
  [/PLUMB/, '/home-plumbing.webp'],
  [/CLEAN/, '/home-cleaning.webp'],
  [/ELECTRIC/, '/category-electrician.webp'],
  [/PAINT/, '/category-painter.webp'],
  [/CARPENT/, '/home-repair.webp'],
]
const categoryPhoto = (key = '') => categoryPhotos.find(([pattern]) => pattern.test(key))?.[1] || ''
export const categoryImage = category => slot(`CATEGORY_${category?.service_key}`, categoryPhoto(category?.service_key))
export const categoryIcon = () => 'tool'
