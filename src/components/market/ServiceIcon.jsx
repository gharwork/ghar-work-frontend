import {
  AirVent, Bug, Car, Droplets, Hammer, HardHat, Leaf, PaintRoller, Sparkles, Truck, Wrench, Zap,
} from 'lucide-react'

const RULES = [
  [/\bAC\b|AIR|COOL|HVAC|FRIDGE/, AirVent],
  [/ELECTRIC/, Zap],
  [/PLUMB|PIPE|WATER/, Droplets],
  [/PAINT/, PaintRoller],
  [/CARPENT|WOOD|FURNITURE/, Hammer],
  [/CLEAN|WASH|MAID/, Sparkles],
  [/LABOU?R|MASON|CONSTRUCT|MAZDOOR/, HardHat],
  [/GARDEN|LAWN|PLANT/, Leaf],
  [/PEST|FUMIGAT/, Bug],
  [/MOV|SHIFT|DELIVER|LOAD/, Truck],
  [/CAR|MECHANIC|DRIV/, Car],
]

export default function ServiceIcon({ category, ...props }) {
  const text = `${category?.service_key || ''} ${category?.service_name || ''}`.toUpperCase().replace(/_/g, ' ')
  const Icon = RULES.find(([pattern]) => pattern.test(text))?.[1] || Wrench
  return <Icon aria-hidden="true" {...props} />
}
