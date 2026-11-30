import { brand } from './brand.js'

export default function BrandMark({ className = 'gw-brand-mark' }) {
  return <img src={brand.logo} alt="" width="40" height="40" className={className} />
}
