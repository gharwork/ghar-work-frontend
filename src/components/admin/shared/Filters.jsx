import { useId } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { Input, Label, NativeSelect } from '@/components/ui/input'

export function FilterBar({ list, children }) {
  const copy = useCopy()
  return (
    <form
      role="search"
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      {children}
      <Button variant="ghost" disabled={!list.isFiltered} onClick={list.reset}>
        <RotateCcw aria-hidden="true" />
        {copy('Reset', 'ری سیٹ')}
      </Button>
    </form>
  )
}

export function SearchFilter({ list, name = 'search', label, placeholder }) {
  const id = useId()
  return (
    <div className="grid min-w-56 flex-1 gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id={id}
          type="search"
          className="ps-9"
          maxLength={100}
          placeholder={placeholder}
          value={list.draft[name]}
          onChange={(event) => list.setFilter(name, event.target.value)}
        />
      </div>
    </div>
  )
}

export function SelectFilter({ list, name, label, options }) {
  const copy = useCopy()
  const id = useId()
  return (
    <div className="grid min-w-40 gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        value={list.draft[name]}
        onChange={(event) => list.setFilter(name, event.target.value)}
      >
        <option value="">{copy('All', 'سب')}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </NativeSelect>
    </div>
  )
}
