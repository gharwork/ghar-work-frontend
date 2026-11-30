const env = import.meta.env

const slot = (name, fallback = '') => env[`VITE_IMAGE_${name}`] || fallback

export const media = {
  customerHero: slot('CUSTOMER_HERO', '/home-interior.webp'),
  workerHero: slot('WORKER_HERO', '/home-repair.webp'),
  jobsHero: slot('JOBS_HERO', '/home-plumbing.webp'),
  postJob: slot('POST_JOB', '/home-cleaning.webp'),
}

const categoryPhotos = {
  PLUMBING: '/home-repair.webp', PLUMBER: '/home-repair.webp', CLEANING: '/home-cleaning.webp',
  ELECTRICIAN: '/category-electrician.webp', ELECTRICAL: '/category-electrician.webp', PAINTER: '/category-painter.webp',
  PAINTING: '/category-painter.webp', CARPENTRY: '/home-repair.webp',
}
export const categoryImage = category => slot(`CATEGORY_${category?.service_key}`, categoryPhotos[category?.service_key] || '')
export const categoryIcon = () => 'tool'
