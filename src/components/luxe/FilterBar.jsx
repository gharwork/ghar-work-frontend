import { X } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Input, NativeSelect } from '@/components/ui/input'
import { cities } from '@/cities.js'
import { cn } from '@/lib/utils'
import { Chip } from './States.jsx'

const RADII = [5, 10, 25, 50]
const control = 'h-9 rounded-full bg-card text-[13px]'

export function FilterBar({ children, isFiltered, onReset, summary }) {
  const copy = useCopy()
  return (
    <section
      aria-label={copy('Filters', 'فلٹرز')}
      className="lx-rise fx-sticky flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-2.5 shadow-card"
    >
      {children}
      <div className="ms-auto flex items-center gap-2 ps-2">
        <p className="text-[13px] font-semibold whitespace-nowrap text-muted-foreground" aria-live="polite">
          {summary}
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold text-primary hover:bg-accent"
          >
            <X className="size-3.5" aria-hidden="true" />
            {copy('Clear filters', 'فلٹرز صاف کریں')}
          </button>
        )}
      </div>
    </section>
  )
}

export function FilterField({ children, className }) {
  return <div className={cn('w-full sm:w-44', className)}>{children}</div>
}

export function CityFilter({ value, onChange }) {
  const copy = useCopy()
  return (
    <FilterField className="sm:w-40">
      <NativeSelect
        aria-label={copy('City', 'شہر')}
        className={control}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{copy('All cities', 'تمام شہر')}</option>
        {cities.map((city) => (
          <option key={city.name} value={city.name}>
            {city.name}
          </option>
        ))}
      </NativeSelect>
    </FilterField>
  )
}

export function RadiusFilter({ value, onChange, available }) {
  const copy = useCopy()
  if (!available) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={copy('Distance from you', 'آپ سے فاصلہ')}>
      <Chip active={!value} className="h-8 px-3" onClick={() => onChange('')}>
        {copy('Any distance', 'کوئی بھی فاصلہ')}
      </Chip>
      {RADII.map((radius) => (
        <Chip key={radius} active={value === radius} className="h-8 px-3" onClick={() => onChange(radius)}>
          {copy(`${radius} km`, `${radius} کلومیٹر`)}
        </Chip>
      ))}
    </div>
  )
}

export function MoneyFilter({ label, value, onChange, placeholder }) {
  return (
    <FilterField className="sm:w-28">
      <Input
        aria-label={label}
        inputMode="numeric"
        className={control}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, '').slice(0, 8))}
      />
    </FilterField>
  )
}

export function TextFilter({ label, value, onChange, placeholder }) {
  return (
    <FilterField className="sm:w-48">
      <Input
        aria-label={label}
        className={control}
        value={value}
        maxLength={80}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </FilterField>
  )
}

export function SelectFilter({ label, value, onChange, options, className }) {
  return (
    <FilterField className={className}>
      <NativeSelect
        aria-label={label}
        className={control}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </NativeSelect>
    </FilterField>
  )
}
