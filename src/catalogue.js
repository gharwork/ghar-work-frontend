export const services = [
  {
    id: 'cleaning',
    icon: 'sparkle',
    name: 'Home cleaning',
    ur: 'گھر کی صفائی',
    category: 'care',
    price: 1500,
    duration: '2-3 hours',
    tone: 'purple',
    image: '/home-cleaning.webp',
    description:
      'A fresh space, without the extra work. Plan a thorough clean for the rooms that need a little love.',
    descriptionUr: 'اپنے گھر کی مکمل صفائی کا منصوبہ بنائیں۔',
    includes: [
      'Floors and surface cleaning',
      'Kitchen and bathroom care',
      'A checklist tailored to your space',
    ],
  },
  {
    id: 'ac',
    icon: 'snow',
    name: 'AC service & repair',
    ur: 'اے سی سروس',
    category: 'repair',
    price: 1800,
    duration: '1-2 hours',
    tone: 'blue',
    image: '/home-repair.webp',
    description:
      'Keep your home comfortable. Describe your cooling issue and prepare a service request.',
    descriptionUr: 'کولنگ کے مسئلے کی تفصیل دیں اور سروس کی درخواست تیار کریں۔',
    includes: [
      'Cooling and airflow inspection',
      'Filter cleaning assessment',
      'Repair requirements review',
    ],
  },
  {
    id: 'electrician',
    icon: 'bolt',
    name: 'Electrical repairs',
    ur: 'بجلی کی مرمت',
    category: 'repair',
    price: 800,
    duration: '1-2 hours',
    tone: 'amber',
    image: '/home-repair.webp',
    description:
      'From a new light to a faulty switch, get the details ready for your next electrical job.',
    descriptionUr: 'نئی لائٹ یا خراب سوئچ کی مرمت کی تفصیلات تیار کریں۔',
    includes: [
      'Wiring and switch inspection',
      'Light fitting requirements',
      'Safety assessment',
    ],
  },
  {
    id: 'plumber',
    icon: 'drop',
    name: 'Plumbing services',
    ur: 'پلمبنگ سروس',
    category: 'repair',
    price: 900,
    duration: '1-2 hours',
    tone: 'blue',
    image: '/home-plumbing.webp',
    description:
      'Leaky taps, blocked drains, and everything in between. Start with a clear plan.',
    descriptionUr: 'نل، پائپ اور نالی کی مرمت کا منصوبہ بنائیں۔',
    includes: [
      'Leak and drainage inspection',
      'Fixture repair assessment',
      'Parts quoted separately',
    ],
  },
  {
    id: 'carpenter',
    icon: 'tool',
    name: 'Carpentry',
    ur: 'کارپینٹری',
    category: 'improve',
    price: 1200,
    duration: '2-4 hours',
    tone: 'peach',
    image: '/home-interior.webp',
    description:
      'Make the pieces you love work beautifully again, from doors to everyday furniture.',
    descriptionUr: 'دروازوں اور فرنیچر کی مرمت کی درخواست تیار کریں۔',
    includes: [
      'Furniture repair assessment',
      'Hinge and fitting inspection',
      'Custom work requirements',
    ],
  },
  {
    id: 'painter',
    icon: 'paint',
    name: 'Painting',
    ur: 'رنگ و روغن',
    category: 'improve',
    price: 2500,
    duration: 'Site assessment',
    tone: 'pink',
    image: '/home-interior.webp',
    description:
      'A fresh colour can change everything. Plan your room refresh, one detail at a time.',
    descriptionUr: 'اپنے کمروں کے رنگ و روغن کا منصوبہ بنائیں۔',
    includes: [
      'Room and surface assessment',
      'Colour and finish planning',
      'Materials quoted separately',
    ],
  },
  {
    id: 'gardening',
    icon: 'leaf',
    name: 'Garden care',
    ur: 'باغبانی',
    category: 'care',
    price: 1400,
    duration: '2-3 hours',
    tone: 'green',
    image: '/home-interior.webp',
    description: 'Give your little patch of green the attention it deserves.',
    descriptionUr: 'اپنے باغ اور پودوں کی دیکھ بھال کا منصوبہ بنائیں۔',
    includes: [
      'Plant and lawn assessment',
      'Pruning requirements',
      'Seasonal maintenance planning',
    ],
  },
  {
    id: 'appliance',
    icon: 'settings',
    name: 'Appliance repair',
    ur: 'آلات کی مرمت',
    category: 'repair',
    price: 1100,
    duration: '1-2 hours',
    tone: 'purple',
    image: '/home-repair.webp',
    description:
      'Help your everyday essentials get back to their best. Tell us what needs attention.',
    descriptionUr: 'گھریلو آلات کی خرابی کی تفصیلات دیں۔',
    includes: [
      'Appliance fault assessment',
      'Model-specific requirements',
      'Repair estimate planning',
    ],
  },
]

export const serviceById = (id) => services.find((service) => service.id === id)
export const money = (value) =>
  `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`
export const serviceName = (service, lang) =>
  lang === 'ur' ? service.ur : service.name
export const localDate = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
