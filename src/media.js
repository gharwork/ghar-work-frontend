const env = import.meta.env

const slot = (name, fallback = '') => env[`VITE_IMAGE_${name}`] || fallback

export const media = {
  customerHero: slot('CUSTOMER_HERO', '/home-interior.webp'),
  workerHero: slot('WORKER_HERO', '/home-repair.webp'),
  jobsHero: slot('JOBS_HERO', '/home-plumbing.webp'),
  postJob: slot('POST_JOB', '/home-cleaning.webp'),
}

export const categoryImage = category => category?.service_key ? slot(`CATEGORY_${category.service_key}`) : ''
export const categoryIcon = () => 'tool'
